# WordAlerts

Te avisa cuando alguien escribe las palabras o frases que elijas, en cualquier servidor o mensaje directo, y te deja buscar quién las escribió antes. Funciona aunque el canal o el servidor estén silenciados y aunque la persona esté bloqueada o ignorada.

Todo está en una pestaña **Alertas** dentro de **Amigos**, junto a *En línea*, *Todos* y *Añadir amigo*.

Plugin para **Vencord**.

![Llega un mensaje con una palabra vigilada y sale el aviso, luego se busca quién la escribió antes](images/wordalerts.gif)

<sub>Demostración con nombres y fotos inventados.</sub>

## Índice
1. [Cómo se usa](#cómo-se-usa)
2. [Buscar en mensajes anteriores](#buscar-en-mensajes-anteriores)
3. [Cómo busca las palabras](#cómo-busca-las-palabras)
4. [Ajustes](#ajustes)
5. [Limitaciones](#limitaciones)
6. [Requisitos](#requisitos)
7. [Instalación paso a paso](#instalación-paso-a-paso)
8. [Activar el plugin](#activar-el-plugin)
9. [Actualizar](#actualizar)
10. [Desinstalar](#desinstalar)
11. [Problemas frecuentes](#problemas-frecuentes)
12. [Estructura del repositorio](#estructura-del-repositorio)
13. [Aviso](#aviso)

## Cómo se usa
![Pestaña Alertas con las palabras vigiladas y los avisos guardados](images/wordalerts.png)

1. Ve a **Amigos** y abre la pestaña **Alertas**.
2. Escribe una palabra o frase y pulsa **Enter** o **Vigilar**. Para quitarla, pulsa la **×** de la palabra.
3. Cuando alguien la escriba, te sale un aviso con quién fue, dónde y el mensaje. Al hacer clic en el aviso vas directo a ese mensaje.

Cada aviso también se guarda en la sección **Avisos** de la pestaña, con la palabra resaltada. El número rojo en la pestaña indica cuántos avisos nuevos tienes. Al hacer clic en uno vas a ese mensaje.

Los mensajes de personas bloqueadas llevan la etiqueta **bloqueado**, y los que alguien editó para añadir la palabra llevan **editado**.

## Buscar en mensajes anteriores
En la pestaña **Alertas**, entra en **Buscar en mensajes anteriores**, escribe una palabra o frase y pulsa **Buscar**. También puedes pulsar directamente una de tus palabras vigiladas.

Busca en todos tus servidores y, si dejas marcada la casilla, también en tus mensajes directos y grupos. Va sitio por sitio y muestra por cuál va. Los resultados aparecen mientras busca, del más nuevo al más viejo, con quién lo escribió, dónde y cuándo. Al hacer clic en uno vas a ese mensaje.

Salen también los mensajes de las personas que tienes bloqueadas, con la etiqueta **bloqueado**. Puedes cambiar de pestaña mientras busca y la búsqueda sigue. Con **Parar** la detienes.

## Cómo busca las palabras
Esto vale para los avisos nuevos:

| Palabra | Avisa con | No avisa con |
|---|---|---|
| `sorteo` | SORTEO, sortéo, 𝓼𝓸𝓻𝓽𝓮𝓸, sorteos | – |
| `sol` | sol, Sol, soles | soldado |
| `commission` | Commission, commissions | – |

- No importan las mayúsculas, las tildes ni las letras decoradas.
- Por defecto busca palabras completas, aunque también avisa con el plural.
- No te avisa de tus propios mensajes.
- Si estás mirando ese canal en ese momento, no te sale el aviso, pero sí se guarda en la lista.

## Ajustes
En Ajustes → Vencord → Plugins → **WordAlerts** (el engranaje):

| Ajuste | Qué hace | Por defecto |
|---|---|---|
| Palabras | Las mismas que en la pestaña Alertas, separadas por comas | vacío |
| Solo palabras completas | Si lo desactivas, "sol" también avisa con "soldado" | activado |
| Avisar también de mensajes de bots | Útil para sorteos o avisos de bots | activado |
| Mostrar un aviso en pantalla | Si lo desactivas, solo se guardan en la lista | activado |

## Limitaciones
- **Los avisos son solo para mensajes nuevos.** Para los anteriores usa **Buscar en mensajes anteriores**.
- **La búsqueda de mensajes anteriores usa el buscador de Discord.** Por eso busca como Discord: no siempre ignora las tildes ni las letras decoradas, y trae como mucho los 25 mensajes más recientes de cada servidor o MD. Si hay más, te dice cuántos quedaron sin cargar.
- **La búsqueda en MD tarda más.** Discord solo deja buscar en un MD cada vez, así que si tienes muchos tarda un rato. Desmarca la casilla para buscar solo en servidores.
- **Solo donde puedes leer.** Si no tienes acceso a un canal, Discord no te envía sus mensajes.
- **Con Discord abierto.** Mientras Discord está cerrado no llegan mensajes, así que tampoco avisos.
- **La lista guarda los últimos 300 avisos.**
- **Solo la aplicación de escritorio.** Vencord no funciona en la app del móvil.

## Requisitos
- Windows, macOS o Linux con la aplicación de escritorio de Discord instalada.
- [Node.js LTS](https://nodejs.org) (versión 20 o superior).
- [Git](https://git-scm.com).
- pnpm (se instala con un comando, ver más abajo).
- Conexión a internet para descargar las dependencias (unos 200 MB).

## Instalación paso a paso
Los plugins propios no están en el instalador oficial de Vencord. Van compilados dentro de Vencord, así que hay que descargar su código fuente, añadir este plugin y volver a compilar. Los ajustes y los plugins que ya tengas no se pierden.

Si ya instalaste otro plugin propio (por ejemplo [LastSeen](https://github.com/ccrccne/vencord-lastseen), [VoiceLog](https://github.com/ccrccne/vencord-voicelog), [ImageToGif](https://github.com/ccrccne/vencord-imagetogif), [PeopleSearch](https://github.com/ccrccne/vencord-peoplesearch) o [NameHistory](https://github.com/ccrccne/vencord-namehistory)), ya tienes Vencord descargado: salta al paso 4.

Los comandos son para Windows (PowerShell). En macOS y Linux son los mismos, salvo la instalación de Node y Git.

### 1. Instalar Node.js y Git
En Windows, con winget:
```bash
winget install OpenJS.NodeJS.LTS Git.Git
```
Cierra la terminal y ábrela de nuevo para que reconozca los programas. Comprueba que funcionan:
```bash
node -v
git --version
```

### 2. Instalar pnpm
```bash
npm i -g pnpm
```

### 3. Descargar Vencord
```bash
git clone https://github.com/Vendicated/Vencord.git
cd Vencord
```

### 4. Descargar este plugin y copiarlo
Descarga este repositorio (botón verde **Code → Download ZIP**, o con `git clone https://github.com/ccrccne/vencord-wordalerts.git`).

Copia la carpeta `wordAlerts` dentro de `Vencord/src/userplugins/`. Si la carpeta `userplugins` no existe, créala. Debe quedar así:
```
Vencord/
└── src/
    └── userplugins/
        └── wordAlerts/
            ├── index.tsx
            ├── styles.css
            ├── match.ts
            └── search.ts
```

### 5. Instalar dependencias y compilar
Dentro de la carpeta `Vencord`:
```bash
pnpm install
pnpm build
```
`pnpm install` tarda unos minutos la primera vez. Si aparecen avisos amarillos (`WARN`) sobre la versión de pnpm o la velocidad de descarga, no son errores.

### 6. Inyectar en Discord
Cierra Discord por completo, incluido el icono de la bandeja del sistema, y ejecuta:
```bash
pnpm inject
```
Es interactivo: te muestra tus instalaciones de Discord y eliges la que quieras con las flechas y Enter. Cuando termine, abre Discord.

## Activar el plugin
1. En Discord, abre **Ajustes de usuario**.
2. En la sección **Vencord Settings**, entra en **Plugins**.
3. Escribe `WordAlerts` en el buscador.
4. Activa el interruptor.

En **Amigos** aparece la pestaña **Alertas**.

## Actualizar
Dentro de la carpeta `Vencord`:
```bash
git pull
pnpm install
pnpm build
pnpm inject
```
Para actualizar solo este plugin, vuelve a copiar la carpeta `wordAlerts` a `src/userplugins/` antes de compilar. Como el plugin va compilado dentro de Vencord, hay que repetir la compilación cada vez que Vencord se actualice. Tus palabras y tus avisos no se pierden al actualizar.

## Desinstalar
- **Solo el plugin:** desactívalo en Ajustes → Vencord → Plugins. Si quieres borrarlo del todo, elimina `src/userplugins/wordAlerts`, compila (`pnpm build`) e inyecta de nuevo.
- **Todo Vencord:** con Discord cerrado, ejecuta en la carpeta de Vencord:
  ```bash
  pnpm uninject
  ```

## Problemas frecuentes
- **`node`, `git` o `pnpm` no se reconoce:** cierra y abre la terminal tras instalarlos. Si sigue igual, reinicia el equipo.
- **No aparece la pestaña Alertas:** comprueba que la carpeta está en `src/userplugins/wordAlerts/`, que ejecutaste `pnpm build` después de copiarla, que volviste a ejecutar `pnpm inject` y que el plugin está activado.
- **No me sale el aviso en pantalla:** revisa que **Mostrar un aviso en pantalla** esté activado. Si Discord está minimizado, Windows tiene que permitir las notificaciones de Discord. También puedes elegir el tipo de aviso en Ajustes → Vencord → Notificaciones.
- **Error de compilación en `pnpm build`:** Vencord cambia con frecuencia. Si una actualización rompe el plugin, abre un *issue* con el mensaje de error.

## Estructura del repositorio
```
vencord-wordalerts/
├── wordAlerts/
│   ├── index.tsx    # plugin para Vencord (avisos y pestaña Alertas)
│   ├── styles.css   # estilos de la pestaña
│   ├── match.ts     # busca las palabras dentro de los mensajes
│   └── search.ts    # busca mensajes anteriores con el buscador de Discord
├── images/          # capturas y GIF de demostración
└── README.md
```

## Aviso
Los mods de cliente como Vencord van contra los Términos de Servicio de Discord. En la práctica rara vez se sanciona su uso, pero el riesgo existe. Este plugin solo lee los mensajes que tu Discord ya recibe, los guarda en tu PC y no automatiza ninguna acción. Úsalo bajo tu propia responsabilidad.

Autor: **cancercocaine** (Discord) · [ccrccne](https://github.com/ccrccne) (GitHub)
