module Elm.Review.ProjectApi exposing (addParsedModule, moduleFinder)

{-| Access to the functions of `Review.Project` that are not available in all the supported versions of `jfmengels/elm-review`.

This is the implementation for versions before v2.17.0. `project-api/lazy` contains the one for the later versions.

-}

import Dict exposing (Dict)
import Elm.Syntax.File exposing (File)
import Review.Project as Project exposing (Project, ProjectModule)


{-| Add a module. These versions of `jfmengels/elm-review` need to have the AST right away.
-}
addParsedModule :
    { path : String
    , source : String
    , moduleName : List String
    , importedModules : List (List String)
    , ast : () -> File
    }
    -> Project
    -> Project
addParsedModule { path, source, ast } project =
    Project.addParsedModule { path = path, source = source, ast = ast () } project


{-| Get a function to find a module by its path. Reuse the function when looking for multiple modules.
-}
moduleFinder : Project -> String -> Maybe ProjectModule
moduleFinder project =
    let
        modules : Dict String ProjectModule
        modules =
            List.foldl (\module_ acc -> Dict.insert module_.path module_ acc) Dict.empty (Project.modules project)
    in
    \path -> Dict.get path modules
