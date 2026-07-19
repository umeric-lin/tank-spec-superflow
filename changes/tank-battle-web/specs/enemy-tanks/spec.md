# Capability Spec: enemy-tanks

## ADDED Requirements

### Requirement: Four enemy tank types

The system SHALL include four enemy tank types with distinct parameters: basic, fast, power, and armor, differing in movement speed, bullet speed, and durability.

#### Scenario: Armor tank withstands multiple hits

- **WHEN** an armor tank is struck by a bullet
- **THEN** it is not destroyed on the first hit (it requires multiple hits) and reflects a damaged state until destroyed

#### Scenario: Fast tank moves faster than basic

- **WHEN** a fast tank and a basic tank move across the same distance
- **THEN** the fast tank completes the movement in less time than the basic tank

### Requirement: Three fixed spawn points

The system SHALL spawn enemy tanks from three fixed spawn points located at the top of the battlefield, cycling through them for successive spawns.

#### Scenario: Enemies appear only at spawn points

- **WHEN** a new enemy tank spawns
- **THEN** it appears at one of the three fixed top spawn points

#### Scenario: Occupied spawn point is avoided

- **WHEN** a spawn point is occupied by another tank at spawn time
- **THEN** the system selects another spawn point or delays the spawn until the point is clear

### Requirement: Timed spawning up to twenty enemies

The system SHALL spawn enemies on a timer (not all at once), up to a total of 20 enemies per game, with no further spawning after 20 have spawned.

#### Scenario: Enemies spawn over time

- **WHEN** the game is in progress and fewer than 20 enemies have spawned
- **THEN** new enemies spawn at regular intervals

#### Scenario: Spawning stops at twenty

- **WHEN** the 20th enemy has spawned
- **THEN** no further enemies spawn for the remainder of the game

### Requirement: Concurrent enemy cap of four

The system SHALL allow at most four enemy tanks on the battlefield simultaneously; a new enemy SHALL NOT spawn while four are already present.

#### Scenario: Spawn withheld at cap

- **WHEN** four enemies are on the battlefield and fewer than 20 have spawned
- **THEN** no new enemy spawns until one of the four is destroyed

### Requirement: Semi-random enemy AI

The system SHALL drive enemy tanks with semi-random AI: each enemy moves in its current direction, changes to a random valid direction upon hitting an obstacle or on a periodic timer, fires periodically, and has a slight bias toward moving downward (toward the base and player).

#### Scenario: Enemy changes direction at obstacle

- **WHEN** an enemy tank moving in a direction encounters blocking terrain or the battlefield edge
- **THEN** it changes to a different valid direction

#### Scenario: Enemy fires periodically

- **WHEN** an enemy tank is active on the battlefield
- **THEN** it fires bullets at periodic intervals

#### Scenario: Enemy biases downward

- **WHEN** an enemy tank chooses a new direction
- **THEN** downward is selected more frequently than a uniform random choice would produce

### Requirement: Enemy tanks block and are blocked

The system SHALL prevent enemy tanks from overlapping each other, the player tank, and blocking terrain.

#### Scenario: Two enemies do not overlap

- **WHEN** two enemy tanks attempt to occupy the same cell
- **THEN** they are blocked from overlapping

### Requirement: Enemies can destroy the player and the base

The system SHALL allow enemy bullets to destroy the player tank and the base, and enemy tanks SHALL be able to fire bullets.

#### Scenario: Enemy bullet destroys player tank

- **WHEN** an enemy bullet strikes a non-invulnerable player tank
- **THEN** the player tank is destroyed
