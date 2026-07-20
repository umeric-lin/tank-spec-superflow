# Capability Spec: player-tank

## ADDED Requirements

### Requirement: Four-direction movement

The system SHALL move the player tank in exactly four directions (up, down, left, right), and the tank SHALL face the direction it last moved or fired.

#### Scenario: Tank faces movement direction

- **WHEN** the player moves the tank upward
- **THEN** the tank moves upward and its facing is set to up

#### Scenario: No diagonal movement

- **WHEN** the player presses two orthogonal movement keys simultaneously
- **THEN** the tank moves in only one direction (no diagonal movement)

### Requirement: Movement blocked by obstacles, edges, and other tanks

The system SHALL prevent the player tank from moving into blocking terrain, off the battlefield edge, or into a cell occupied by another tank.

#### Scenario: Tank stops at battlefield edge

- **WHEN** the player moves the tank toward the battlefield boundary
- **THEN** the tank cannot move beyond the edge

#### Scenario: Tank cannot overlap an enemy tank

- **WHEN** the player tank attempts to move into a cell occupied by an enemy tank
- **THEN** the player tank is blocked

### Requirement: Firing a single bullet

The system SHALL allow the player tank to fire exactly one bullet at a time in its facing direction; a new shot SHALL NOT be spawned until the previous bullet is gone.

#### Scenario: One bullet on screen at a time

- **WHEN** the player fires while a previous player bullet is still in flight
- **THEN** no new bullet is spawned

#### Scenario: Bullet travels in facing direction

- **WHEN** the player fires while facing right
- **THEN** a bullet is spawned traveling to the right

### Requirement: Three lives with respawn

The system SHALL start the player with 3 lives. When the player tank is destroyed and at least one life remains, it SHALL respawn at the player start position.

#### Scenario: Respawn after losing a life

- **WHEN** the player tank is destroyed while more than one life remains
- **THEN** one life is consumed and the tank respawns at the start position

### Requirement: Brief invulnerability on respawn

The system SHALL grant the player tank a brief invulnerability period after respawning, during which it cannot be destroyed, and SHALL visually indicate this state.

#### Scenario: Invulnerable period after respawn

- **WHEN** the player tank respawns
- **THEN** it is invulnerable for a fixed brief duration and visibly flashes or is otherwise distinguished

### Requirement: Player tank destruction consumes a life

The system SHALL consume one life each time the player tank is destroyed by an enemy bullet or enemy-tank collision.

#### Scenario: Bullet from enemy destroys player tank

- **WHEN** an enemy bullet strikes the player tank while it is not invulnerable
- **THEN** the player tank is destroyed and one life is consumed
