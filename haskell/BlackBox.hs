module BlackBox where

import Data.List (nub)

-- Represents the column and row of a position
type Pos = (Int, Int)

-- Represents the four sides of the grid
data Side = North | East | South | West
    deriving (Show, Eq, Ord)

-- Represents an entry or exit position
type EdgePos = (Side, Int)

-- Represents the positions of the hidden atoms
type Atoms = [Pos]

-- Represents the outcome of a ray
data Marking = Absorb | Reflect | Path EdgePos
    deriving (Show, Eq)

-- Represents the entry position and outcome of each ray
type Interactions = [(EdgePos, Marking)]

-- Represents the horizontal and vertical movement of a ray
type Direction = (Int, Int)

-- Returns the starting position and direction of the ray
entryPoint :: Int -> EdgePos -> (Pos, Direction)
entryPoint n (North, i) = ((i, 0), (0, 1))
entryPoint n (East, i)  = ((n + 1, i), (-1, 0))
entryPoint n (South, i) = ((i, n + 1), (0, -1))
entryPoint n (West, i)  = ((0, i), (1, 0))

-- Moves the ray one position in the given direction
move :: Pos -> Direction -> Pos
move (x, y) (dx, dy) = (x + dx, y + dy)

-- Rotates the direction 90 degrees to the left
turnLeft :: Direction -> Direction
turnLeft (dx, dy) = (dy, -dx)

-- Rotates the direction 90 degrees to the right
turnRight :: Direction -> Direction
turnRight (dx, dy) = (-dy, dx)

-- Checks whether a position is inside the grid
insideGrid :: Int -> Pos -> Bool
insideGrid n (x, y) =
    x >= 1 && x <= n && y >= 1 && y <= n

-- Generates all possible entry points around the grid
allEdges :: Int -> [EdgePos]
allEdges n =
    [(side, i) | side <- [North, East, South, West],
                 i <- [1..n]]

-- Converts the exit coordinates into an edge position
exitPoint :: Int -> Pos -> EdgePos
exitPoint n (x, y)
    | y == 0     = (North, x)
    | x == n + 1 = (East, y)
    | y == n + 1 = (South, x)
    | x == 0     = (West, y)
    | otherwise  = error "Invalid exit position"

-- Reverses the direction of the ray by 180 degrees
reverseDirection :: Direction -> Direction
reverseDirection (dx, dy) = (-dx, -dy)

-- Calculates the positions diagonally ahead of the ray
diagonalPositions :: Pos -> Direction -> (Pos, Pos)
diagonalPositions pos dir =
    (move front (turnLeft dir), move front (turnRight dir))
    where
        front = move pos dir

-- Recursively traces the ray until it is absorbed or exits the grid
traceRay :: Int -> Atoms -> EdgePos -> Pos -> Direction -> Marking
traceRay n atoms entry pos dir
    | not (insideGrid n front) =
        if exit == entry then Reflect else Path exit

    | front `elem` atoms = Absorb

    | leftAtom && rightAtom =
        traceRay n atoms entry pos (reverseDirection dir)

    | leftAtom =
        traceRay n atoms entry pos (turnRight dir)

    | rightAtom =
        traceRay n atoms entry pos (turnLeft dir)

    | otherwise =
        traceRay n atoms entry front dir

    where
        front = move pos dir
        exit = exitPoint n front

        (leftPos, rightPos) = diagonalPositions pos dir

        leftAtom = leftPos `elem` atoms
        rightAtom = rightPos `elem` atoms

-- Fires a ray from the given edge position
fireRay :: Int -> Atoms -> EdgePos -> Marking
fireRay n atoms entry
    | front `elem` atoms = Absorb

    | leftPos `elem` atoms || rightPos `elem` atoms =
        Reflect

    | otherwise =
        traceRay n atoms entry front dir

    where
        (pos, dir) = entryPoint n entry

        front = move pos dir

        (leftPos, rightPos) = diagonalPositions pos dir

-- Calculates all interactions for the given grid and atoms
calcBBInteractions :: Int -> Atoms -> Interactions
calcBBInteractions n atoms =
    [(entry, fireRay n atoms entry) | entry <- allEdges n]


-- Determines the grid size from the given interactions
inferGridSize :: Interactions -> Int
inferGridSize interactions =
    maximum (0 : (entries ++ exits))
    where
        entries = [i | ((_, i), _) <- interactions]
        exits = [i | (_, Path (_, i)) <- interactions]

-- Generates all possible positions inside the grid
allPositions :: Int -> [Pos]
allPositions n =
    [(x, y) | x <- [1..n], y <- [1..n]]

-- Generates all possible combinations of k elements from a list
combinations :: Int -> [a] -> [[a]]
combinations 0 _ = [[]]
combinations _ [] = []
combinations k (x:xs)
    | k < 0 = []
    | k > length (x:xs) = []
    | otherwise =
        map (x:) (combinations (k - 1) xs)
        ++ combinations k xs

-- Checks whether the atoms produce all the given interactions
matchesInteractions :: Int -> Atoms -> Interactions -> Bool
matchesInteractions n atoms interactions =
    all matches interactions
    where
        matches (entry, marking) =
            fireRay n atoms entry == marking

-- Finds all valid atom placements for the given grid size
solveBBForSize :: Int -> Int -> Interactions -> [Atoms]
solveBBForSize n k interactions
    | n <= 0 || k < 0 || k > n * n = []
    | otherwise =
        filter (\atoms -> matchesInteractions n atoms interactions)
               (combinations k (allPositions n))

-- Returns all possible atom positions matching the given interactions
solveBB :: Int -> Interactions -> Atoms
solveBB k interactions =
    nub (concat solutions)
    where
        n = inferGridSize interactions
        solutions = solveBBForSize n k interactions
