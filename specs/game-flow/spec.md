# Capability Spec: game-flow

## ADDED Requirements

### Requirement: Victory by destroying twenty enemies

The system SHALL declare victory when the player destroys 20 enemy tanks in a single game.

#### Scenario: Twentieth enemy destroyed wins

- **WHEN** the player destroys the 20th enemy tank
- **THEN** the game enters the victory state and displays a victory screen

### Requirement: Defeat by losing all lives

The system SHALL declare defeat when the player's lives reach zero (the player tank is destroyed with no lives remaining).

#### Scenario: Third death ends the game

- **WHEN** the player tank is destroyed and no lives remain
- **THEN** the game enters the defeat state and displays a defeat screen

### Requirement: Defeat by base destruction

The system SHALL declare defeat immediately when the base is struck by any bullet.

#### Scenario: Bullet hits the base

- **WHEN** any bullet (player or enemy) strikes the base
- **THEN** the game immediately enters the defeat state and displays a defeat screen

### Requirement: End screen with restart

The system SHALL display an end screen on victory or defeat and SHALL allow the player to restart the game to a fresh initial state.

#### Scenario: Restart from end screen

- **WHEN** the player activates restart on an end screen
- **THEN** the game resets to the initial state (full lives, zero enemies spawned, initial map, score zero, base intact) and play resumes

### Requirement: Pause and resume

The system SHALL allow the player to pause the game, freezing all movement, spawning, and bullets, and SHALL allow resuming from the paused state.

#### Scenario: Pause freezes the game

- **WHEN** the player activates pause during active play
- **THEN** all tanks, bullets, and spawning stop until the player resumes

#### Scenario: Resume continues play

- **WHEN** the player resumes from a paused state
- **THEN** the game continues from the exact state it was in when paused

### Requirement: Kill scoring with remaining counter

The system SHALL track and display a score that increases by a fixed amount per enemy destroyed (varying by enemy type), and SHALL display the count of enemies remaining (20 minus destroyed).

#### Scenario: Score increases by enemy type

- **WHEN** the player destroys a basic tank (worth 100 points)
- **THEN** the score increases by 100 and the remaining-enemy count decreases by one

#### Scenario: Remaining count reflects progress

- **WHEN** the player has destroyed 7 enemies
- **THEN** the displayed remaining count is 13
