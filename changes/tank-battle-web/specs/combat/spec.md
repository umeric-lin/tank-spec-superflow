# Capability Spec: combat

## ADDED Requirements

### Requirement: Bullet travel in straight lines

The system SHALL move each bullet in a straight line in the direction it was fired, at a fixed speed, until it is consumed or leaves the battlefield.

#### Scenario: Bullet flies until consumed

- **WHEN** a bullet is fired to the right across empty terrain
- **THEN** it travels straight right until it hits a target, is blocked, or exits the battlefield

### Requirement: Bullet-terrain interaction follows terrain rules

The system SHALL apply each terrain type's bullet rule when a bullet enters its cell: bullets destroy brick and are consumed; bullets are stopped and consumed by steel; bullets pass through ocean, grass, and empty unaffected.

#### Scenario: Bullet destroyed by brick

- **WHEN** a bullet enters a brick cell
- **THEN** the brick cell is destroyed and the bullet is consumed

#### Scenario: Bullet stopped by steel

- **WHEN** a bullet enters a steel cell
- **THEN** the bullet is consumed and the steel remains

#### Scenario: Bullet crosses ocean and grass

- **WHEN** a bullet enters ocean or grass cells
- **THEN** the bullet continues through unaffected

### Requirement: Bullet-tank destruction

The system SHALL destroy a tank when a bullet strikes it (subject to that tank's durability and invulnerability), and the bullet SHALL be consumed on impact.

#### Scenario: Bullet destroys a one-hit tank

- **WHEN** a bullet strikes a basic enemy tank
- **THEN** the tank is destroyed and the bullet is consumed

### Requirement: Bullet-bullet annihilation

The system SHALL destroy both bullets when two bullets collide with each other.

#### Scenario: Two bullets collide

- **WHEN** a player bullet and an enemy bullet meet at the same position
- **THEN** both bullets are consumed and neither continues

### Requirement: One bullet per tank

The system SHALL allow each tank (player and enemy) to have at most one of its own bullets in flight at a time.

#### Scenario: Tank cannot fire second bullet

- **WHEN** a tank with a bullet in flight attempts to fire again
- **THEN** no second bullet is created for that tank

### Requirement: Bullets are removed at battlefield edge

The system SHALL remove a bullet when it travels beyond the battlefield boundary.

#### Scenario: Bullet leaves the battlefield

- **WHEN** a bullet reaches the battlefield edge and would exit
- **THEN** the bullet is removed without affecting anything beyond the edge
