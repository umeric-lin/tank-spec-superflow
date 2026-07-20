# Capability Spec: rendering

## ADDED Requirements

### Requirement: Canvas-based rendering

The system SHALL render the entire battlefield, terrain, tanks, bullets, and HUD using the HTML Canvas 2D API within a single HTML file.

#### Scenario: All elements drawn on canvas

- **WHEN** the game renders a frame
- **THEN** terrain, tanks, bullets, the base, and the HUD are all drawn on the canvas element

### Requirement: Distinct visual representation per entity and terrain

The system SHALL render each terrain type and each tank type with visually distinct colors or patterns so they are distinguishable at a glance.

#### Scenario: Terrain types are distinguishable

- **WHEN** the battlefield is rendered
- **THEN** brick, ocean, steel, grass, and empty each have a distinct appearance

#### Scenario: Enemy types are distinguishable

- **WHEN** multiple enemy types are on screen
- **THEN** basic, fast, power, and armor tanks are visually distinguishable

### Requirement: Tank facing is visible

The system SHALL render each tank with a visible barrel or directional indicator showing its current facing direction.

#### Scenario: Facing indicator reflects direction

- **WHEN** a tank is facing up
- **THEN** its rendered barrel or indicator points up

### Requirement: Grass renders above tanks to obscure them

The system SHALL render grass terrain in a layer above tanks and bullets, so that tanks and bullets positioned under grass cells are visually obscured (hidden) by the grass.

#### Scenario: Tank under grass is hidden

- **WHEN** a tank is positioned on grass cells
- **THEN** the grass is drawn over the tank, obscuring it from view

#### Scenario: Grass does not hide tanks on empty cells

- **WHEN** a tank is on empty terrain adjacent to grass
- **THEN** the tank remains fully visible (grass only obscures what is under grass cells)

### Requirement: HUD displays lives, score, and remaining enemies

The system SHALL render a HUD showing the player's remaining lives, current score, and enemies remaining, updated in real time.

#### Scenario: HUD reflects current state

- **WHEN** the player loses a life or destroys an enemy
- **THEN** the HUD updates the lives and score or remaining counters immediately
