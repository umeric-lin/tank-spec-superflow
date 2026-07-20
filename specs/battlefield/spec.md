# Capability Spec: battlefield

## ADDED Requirements

### Requirement: Fixed predefined battlefield map

The system SHALL render a fixed, predefined battlefield map that is identical at the start of every game and contains all five terrain types plus the player start position, three enemy spawn points, and the base.

#### Scenario: Map is identical each game

- **WHEN** a new game starts (initial or after restart)
- **THEN** the battlefield layout (terrain placement, base location, spawn points, player start) matches the predefined map exactly

#### Scenario: All five terrain types present

- **WHEN** the battlefield is rendered
- **THEN** it contains at least one cell each of empty, brick, ocean, steel, and grass terrain

### Requirement: Grid-based terrain with per-cell granularity

The system SHALL model the battlefield as a grid where each terrain cell is independently tracked, so that individual brick cells can be destroyed without affecting adjacent cells.

#### Scenario: Adjacent brick cells survive a single hit

- **WHEN** a bullet strikes one brick cell that has an intact neighboring brick cell
- **THEN** only the struck brick cell is destroyed and the neighboring brick cell remains intact

### Requirement: Tank footprint blocks on any overlapping terrain

The system SHALL treat each tank as occupying a 2×2 cell footprint, and a tank SHALL be blocked whenever any cell of its footprint would overlap blocking terrain.

#### Scenario: Tank footprint cannot partially enter blocking terrain

- **WHEN** a tank attempts to move into a position where any cell of its 2×2 footprint would overlap brick, ocean, or steel
- **THEN** the tank is blocked and does not enter that position

### Requirement: Empty terrain is fully passable

The system SHALL allow both tanks and bullets to pass freely through empty terrain cells without interaction.

#### Scenario: Tank and bullet traverse empty cells

- **WHEN** a tank or a bullet moves across empty terrain
- **THEN** it passes through with no obstruction and the terrain is unchanged

### Requirement: Brick terrain blocks tanks and is destructible by bullets

The system SHALL block tanks from entering brick cells, and a bullet that strikes a brick cell SHALL destroy that brick cell (turning it to empty) and be consumed.

#### Scenario: Bullet destroys a brick cell

- **WHEN** a bullet strikes an intact brick cell
- **THEN** that brick cell becomes empty and the bullet is consumed

#### Scenario: Tank cannot enter brick

- **WHEN** a tank attempts to move into a cell containing brick
- **THEN** the tank is blocked

### Requirement: Ocean terrain blocks tanks but lets bullets pass

The system SHALL block tanks from entering ocean cells, but bullets SHALL pass through ocean cells without being consumed and without destroying the ocean.

#### Scenario: Tank cannot cross ocean

- **WHEN** a tank attempts to move into an ocean cell
- **THEN** the tank is blocked

#### Scenario: Bullet flies over ocean

- **WHEN** a bullet travels across ocean cells
- **THEN** the bullet continues through unaffected and the ocean remains

### Requirement: Steel terrain blocks tanks and bullets and is indestructible

The system SHALL block both tanks and bullets from passing through steel cells, and steel SHALL NOT be destroyed by bullets.

#### Scenario: Tank cannot enter steel

- **WHEN** a tank attempts to move into a steel cell
- **THEN** the tank is blocked

#### Scenario: Bullet is stopped by steel without destroying it

- **WHEN** a bullet strikes a steel cell
- **THEN** the bullet is consumed and the steel cell remains intact

### Requirement: Grass terrain is passable and indestructible

The system SHALL allow both tanks and bullets to pass through grass cells, and grass SHALL NOT be destroyed by bullets.

#### Scenario: Tank and bullet pass through grass

- **WHEN** a tank or bullet moves through grass cells
- **THEN** it passes through unobstructed and the grass remains

### Requirement: Base placement on the battlefield

The system SHALL place the base (大本营) at a fixed position on the battlefield, surrounded by protective brick walls at game start.

#### Scenario: Base is surrounded by bricks at start

- **WHEN** a new game starts
- **THEN** the base is present at its fixed position and is enclosed by intact brick walls
