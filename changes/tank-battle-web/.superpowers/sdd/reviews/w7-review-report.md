### Spec Compliance: ✅
- **3-layer render order**: Correct (terrain base → tanks/bullets/base → grass overlay last) in index.html's render() function.
- **Input handling**: All keys implemented (Arrow/WASD move, Space/J fire, P/Esc pause, Enter/R restart) via handleInput().
- **Game loop**: Fixed timestep with requestAnimationFrame, stepping at 10Hz (dt=1) and rendering each frame.
- **HUD**: Lives, score, remaining enemies (20 - destroyed) displayed.
- **Overlays**: Win/lose/pause overlays correctly rendered.
- **Invuln flicker**: Player flickers when invulnTimer > 0 (frameCount % 10 < 5).
- **Colors**: Terrain (EMPTY/BRICK/OCEAN/STEEL) and enemy types (BASIC/FAST/POWER/ARMOR) have distinct colors.
- **Base rendering**: Base drawn at BASE_POS.
- **No external dependencies**: index.html uses only engine.js (UMD script, no ES modules or external libs), file://-loadable.
- **engine.js changes**: Only INVULN_DURATION fix (250→25, one line, no scope creep).
- **test 7.1**: Added and covers move/fire/pause/restart.

### Strengths
- Clear 3-layer render separation in drawTerrainBase(), drawTank()/drawBullet()/drawBase(), drawGrassOverlay().
- Proper input handling with key state tracking for continuous movement.
- Fixed timestep loop with accumulator to prevent spiral-of-death.
- INVULN_DURATION fix correctly aligns with 10Hz step for 2.5s invulnerability.
- All 28 tests pass.

### Issues: None (no critical, important, or minor issues found)

### Assessment: Task quality: Approved
