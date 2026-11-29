# GAME-WEAPONS-DAMAGE — Requirements

Governing spec: [spec.md](spec.md).

| ID | Requirement | Acceptance |
|---|---|---|
| `GAME-WEAPONS-DAMAGE-R001` | **Apply damage to a target.** The game applies damage to a target based on weapon damage and hit zone..
| `GAME-WEAPONS-DAMAGE-R002` | **Reduce health by damage.** The game reduces the target's health by the applied damage..
| `GAME-WEAPONS-DAMAGE-R003` | **Mitigate damage with armor.** The game reduces incoming damage based on the target's armor value..
| `GAME-WEAPONS-DAMAGE-R004` | **Reduce armor by damage.** The game reduces armor value after absorbing damage..
| `GAME-WEAPONS-DAMAGE-R005` | **Calculate hit zone multiplier.** The game applies a damage multiplier based on the hit zone (head, chest, limb)..
| `GAME-WEAPONS-DAMAGE-R006` | **Trigger death.** The game triggers death when a target's health reaches zero..
| `GAME-WEAPONS-DAMAGE-R007` | **Track damage source.** The game tracks who dealt the damage for scoring and wanted levels..
| `GAME-WEAPONS-DAMAGE-R008` | **Damage type handling.** The game handles different damage types (bullet, explosive, fire, fall)..
