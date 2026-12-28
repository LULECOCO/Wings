# MC-HEROES

Mod de superhéroes y mutantes (X-Men) para **Minecraft 1.21.1 (Fabric)** con poderes, mutaciones, trajes, sueros y progresión escalable.

- **Mutaciones actuales:** Alas de Arcángel, Invisibilidad (`R`), Poder óptico / Cíclope (`V`, `G`, `K`, `C`, `B`, `X`), **Wolverine** (`Z` garras de hueso, `J` ráfaga, `N` embestida, trepar paredes `W`/`Espacio` + `Shift`), **Jean Grey / Fénix** (`H` onda telequinética, `Y` escudo telequinético, `U` Forma Fénix 10+ XP), **Bestia** (skin HD azul, escala `1.12×`, orejas/melena/colmillos/hebilla/garras 3D, `I` salto acrobático, `O` golpe sísmico) e **Iceman** (skin HD cristalina y piezas 3D de hielo, `M` Forma de Hielo, `P` Ráfaga Criogénica, `L` Tobogán/Puente de Hielo temporal).
- **Animaciones:** poses y movimientos sincronizados en tiempo real (`HeroAnim` + `PlayerEntityModelMixin`) para todos los héroes, además de los archivos JSON listos para **Player Animator 2.0+** (`player_animations/*.json`) y **GeckoLib 4.x** (`geo/` y `animations/`).
- **Mecánicas base:** pestaña creativa **MC-HEROES**, materiales (`gen_x`, `adamantium_ingot`, `cuarzo_rubi`, `cristal_hielo`), **Cura Mutante**, 7 sueros dirigidos por héroe, 33 recetas totales, 6 logros, tag de picado `mineable/pickaxe` para la Cámara de Suero y comandos `/mcheroes` (`lista`, `dar`, `quitar`).
- **Código fuente del mod:** `alas_arcangel.zip` (se mantiene el nombre del ZIP y el ID interno `alasmod` para conservar compatibilidad con mundos guardados).
- **Compilación automática:** `.github/workflows/build.yml` (Actions → `Compilar mod` → Artifact `mod-mc-heroes`).
