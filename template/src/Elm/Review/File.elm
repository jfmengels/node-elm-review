module Elm.Review.File exposing (ParsedFile, RawFile, decode)

{-| Represents an Elm file.


# Decoding

@docs ParsedFile, RawFile, decode

-}

import Elm.Parser
import Elm.Review.AstCodec as AstCodec
import Elm.Syntax.Exposing exposing (Exposing(..))
import Elm.Syntax.File exposing (File)
import Elm.Syntax.Module exposing (Module(..))
import Elm.Syntax.Node exposing (Node(..))
import Elm.Syntax.Range as Range
import Json.Decode as Decode


type alias RawFile =
    { path : String
    , source : String
    , parsed : Maybe ParsedFile
    }


{-| The AST is kept as a JSON string, which takes a lot less memory than the decoded AST.
It gets decoded only when it is needed.
-}
type alias ParsedFile =
    { moduleName : List String
    , importedModules : List (List String)
    , ast : () -> File
    }



-- DECODING


decode : Decode.Decoder RawFile
decode =
    Decode.map2 Tuple.pair
        (Decode.field "path" Decode.string)
        (Decode.field "source" Decode.string)
        |> Decode.andThen
            (\( path, source ) ->
                Decode.oneOf
                    [ Decode.field "parsed" (parsedFileDecoder source) |> Decode.map Just
                    , Decode.succeed Nothing
                    ]
                    |> Decode.map (\parsed -> { path = path, source = source, parsed = parsed })
            )


parsedFileDecoder : String -> Decode.Decoder ParsedFile
parsedFileDecoder source =
    Decode.map3
        (\moduleName importedModules json ->
            { moduleName = moduleName
            , importedModules = importedModules
            , ast = \() -> decodeAst moduleName source json
            }
        )
        (Decode.field "moduleName" moduleNameDecoder)
        (Decode.field "importedModules" (Decode.list moduleNameDecoder))
        (Decode.field "ast" Decode.string)


moduleNameDecoder : Decode.Decoder (List String)
moduleNameDecoder =
    Decode.list Decode.string


decodeAst : List String -> String -> String -> File
decodeAst moduleName source json =
    case Decode.decodeString AstCodec.decode json of
        Ok ast ->
            ast

        Err _ ->
            -- The JSON was created from a successful parse of the same source code, so this should not happen.
            case Elm.Parser.parseToFile source of
                Ok ast ->
                    ast

                Err _ ->
                    { moduleDefinition =
                        Node Range.empty
                            (NormalModule
                                { moduleName = Node Range.empty moduleName
                                , exposingList = Node Range.empty (All Range.empty)
                                }
                            )
                    , imports = []
                    , declarations = []
                    , comments = []
                    }
