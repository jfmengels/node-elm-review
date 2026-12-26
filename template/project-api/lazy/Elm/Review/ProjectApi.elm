module Elm.Review.ProjectApi exposing (addParsedModule, moduleFinder)

{-| Access to the functions of `Review.Project` that are not available in all the supported versions of `jfmengels/elm-review`.

This is the implementation for v2.17.0 and later. `project-api/eager` contains the one for the older versions.

-}

import Elm.Syntax.File exposing (File)
import Review.Project as Project exposing (Project, ProjectModule)


{-| Add a module without decoding its AST until it is needed.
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
addParsedModule =
    Project.addLazilyParsedModule


{-| Get a function to find a module by its path. Reuse the function when looking for multiple modules.
-}
moduleFinder : Project -> String -> Maybe ProjectModule
moduleFinder project path =
    Project.getModuleByPath path project
