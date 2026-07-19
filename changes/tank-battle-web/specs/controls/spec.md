# Capability Spec: controls

## ADDED Requirements

### Requirement: Keyboard movement in four directions

The system SHALL move the player tank using the Arrow keys and SHALL also support WASD as an equivalent binding for up, down, left, and right movement.

#### Scenario: Arrow keys move the tank

- **WHEN** the player presses the Up arrow key
- **THEN** the player tank moves up

#### Scenario: WASD keys move the tank

- **WHEN** the player presses the D key
- **THEN** the player tank moves right

### Requirement: Fire key

The system SHALL fire the player tank's bullet when the player presses the Space key and SHALL also support the J key as an equivalent fire binding.

#### Scenario: Space fires a bullet

- **WHEN** the player presses Space while no player bullet is in flight
- **THEN** the player tank fires a bullet in its facing direction

### Requirement: Pause key

The system SHALL toggle pause when the player presses the P key and SHALL also support the Escape key as an equivalent pause binding.

#### Scenario: P pauses the game

- **WHEN** the player presses P during active play
- **THEN** the game pauses

### Requirement: Restart key on end screen

The system SHALL allow the player to restart from an end screen by pressing a key (Enter or R) or activating an on-screen control.

#### Scenario: Enter restarts after game over

- **WHEN** the player presses Enter on a victory or defeat screen
- **THEN** the game restarts to the initial state

### Requirement: Continuous movement while key held

The system SHALL keep the player tank moving in the direction of a held movement key until the key is released or the tank is blocked.

#### Scenario: Holding a key moves continuously

- **WHEN** the player holds the Right arrow key
- **THEN** the player tank continues moving right until the key is released or it is blocked

### Requirement: Movement and firing are independent

The system SHALL allow the player to move and fire simultaneously (firing does not interrupt movement, and movement does not prevent firing).

#### Scenario: Move and fire at once

- **WHEN** the player holds a movement key and presses the fire key
- **THEN** the tank moves and fires in the same frame (when a bullet slot is available)
