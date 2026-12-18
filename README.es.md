<p align="center">
  <img src="docs/banner.png" alt="Vitrail" width="640">
</p>

<p align="center"><sub><i>Vitrail (se pronuncia «vi-trai») significa vidriera en francés. Antes se llamaba FazzlKit.</i></sub></p>

<p align="center">
  <b>Cristal, movimiento y botones de ventana al estilo de macOS para el navegador Vivaldi.</b>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.5.1-8b5cf6" alt="Version 1.5.1">
  <img src="https://img.shields.io/badge/Windows-10%20%7C%2011-2f6bff" alt="Windows">
  <img src="https://img.shields.io/badge/Vivaldi-8.3-ef3939" alt="Vivaldi 8.3">
  <img src="https://img.shields.io/badge/language-EN%20%7C%20DE%20%7C%20FR%20%7C%20ES%20%7C%20IT%20%7C%20PT-14b8a6" alt="Seis idiomas">
  <img src="https://img.shields.io/github/downloads/FAZZLofficial/Vitrail-for-Vivaldi/total" alt="Descargas">
</p>

<p align="center">
  <a href="README.md">English</a> · <a href="README.de.md">Deutsch</a> · <a href="README.fr.md">Français</a> · <b>Español</b> · <a href="README.it.md">Italiano</a> · <a href="README.pt-BR.md">Português</a>
</p>

<p align="center">
  <a href="https://www.fazzl.dev"><b>fazzl.dev</b></a> · <a href="https://www.fazzl.dev/docs"><b>Documentación</b></a>
</p>

![Página de inicio con el tema Vitrail](docs/start-page.png)

![Vitrail en movimiento: pestañas, menú contextual de cristal, sugerencias, barra lateral y extensiones ocultas](docs/preview.webp)

## Lo más destacado

### Botones de ventana
Colores de macOS, gris, color propio o cristal. El tamaño, la separación y el lado se pueden ajustar.

<p align="center"><img src="docs/window-buttons.png" alt="Los estilos de los botones de ventana" width="600"></p>

### Cristal en todas partes

| Menú contextual | Panel lateral | Descargas |
|:---:|:---:|:---:|
| <img src="docs/glass-menu.png" alt="Menú contextual de cristal" width="300"> | <img src="docs/side-panel.png" alt="Panel lateral de cristal" width="300"> | <img src="docs/downloads.png" alt="Tarjeta de descargas" width="300"> |

### Una sola página de ajustes
Una nueva entrada **Vitrail** en los ajustes de Vivaldi, con una sección por área y una vista previa en directo de las animaciones de pestañas.

| Botones de ventana | Pestañas |
|:---:|:---:|
| <img src="docs/settings.png" alt="Ajustes: botones de ventana" width="440"> | <img src="docs/settings-tabs.png" alt="Ajustes: pestañas" width="440"> |

| Ajustes de Vivaldi | Extensiones ocultas |
|:---:|:---:|
| <img src="docs/vivaldi-settings.png" alt="Los ajustes de Vivaldi con el diseño de Vitrail" width="440"> | <img src="docs/extensions.png" alt="Extensiones ocultas desplegadas junto al botón de puzle" width="440"> |

## Funciones

| | |
|---|---|
| **Botones de ventana** | macOS, gris, color propio o cristal; tamaño, separación, lado; gris cuando la ventana está inactiva |
| **Menú contextual** | De cristal, en el navegador, en páginas web y en campos de texto; colores del tema o cristal neutro |
| **Animaciones** | Apertura y cierre de pestañas, indicador de carga, páginas nuevas, menús, sugerencias, panel lateral |
| **Página de inicio** | Logotipo, reloj (24 o 12 horas), fecha y saludo con tu nombre, todo centrado, modo sencillo, nuevo acceso directo con clic derecho |
| **Descargas** | El botón de descargas de Vivaldi con una tarjeta, anillo de progreso y marca de verificación |
| **Barra lateral** | Barra y ventanas emergentes de cristal, marcador deslizante, barras de desplazamiento finas, efectos al pasar el cursor |
| **Ajustes de Vivaldi** | Las páginas de ajustes de Vivaldi con tarjetas, interruptores y una barra lateral de cristal |
| **Tema Vitrail** | Tema azul oscuro con fondo propio, instalado junto con el mod |
| **Copia de seguridad** | Exporta e importa tus ajustes como archivo, en la carpeta que quieras |
| **Idiomas** | Inglés (predeterminado), alemán, francés, español, italiano y portugués (Brasil) |

## Instalación

1. Descarga `Vitrail-<version>.zip` desde **Releases** y descomprímelo.
2. Haz doble clic en `install.cmd`.
3. Responde a **Activate the Vitrail theme?** (¿activar el tema? Intro = sí, `n` = solo añadirlo a tus temas).
4. Reinicia Vivaldi.

Una tarea programada (`VivaldiKit Repatch`) vuelve a instalar el mod cuando Vivaldi se actualiza.

El instalador encuentra Vivaldi por sí solo. Si está en otro sitio (otra unidad, versión portátil), arrastra su carpeta sobre `install.cmd` o ejecuta `install.cmd "D:\Vivaldi"`. Si Vivaldi está instalado para todos los usuarios, Windows pide una vez permisos de administrador.

Al iniciar Vivaldi, Vitrail consulta las versiones publicadas en GitHub y avisa si hay una nueva. En **Vitrail → Acerca de** puedes buscar manualmente y controlar la instalación automática. La tarea programada instala las versiones verificadas al iniciar sesión o en su comprobación cada hora. Reinicia Vivaldi para cargar la actualización.

## Uso

| | |
|---|---|
| Ajustes | Ajustes de Vivaldi → **Vitrail** |
| Idioma | arriba a la derecha de esa página |
| Desactivar y volver a activar todo | `Ctrl+Alt+Mayús+K` |
| Ajustes en una ventana superpuesta | `Ctrl+Alt+Mayús+V` |
| Desinstalar | `uninstall.cmd` |

Al activar el tema también se desactiva la programación de temas claro y oscuro de Vivaldi; puedes cambiarlo cuando quieras en Ajustes → Temas. Al desinstalar el mod, el tema se queda en tu lista.

## Conviene saber

- Probado con Vivaldi 8.3.4191.57 en Windows 11. Una actualización grande de Vivaldi puede romper alguna función.
- Por ahora solo Windows. Linux está previsto; macOS no es compatible.
- El mod modifica dos archivos en la carpeta de Vivaldi (`window.html`, `main.html`); los originales se guardan al lado como `*.vk-orig`.
- Internamente, las carpetas, los archivos y la tarea siguen llamándose `vivaldikit`.
- Las imágenes muestran un perfil de demostración con accesos directos y archivos inventados.

## Proyecto y licencia

Vitrail es un proyecto independiente y no oficial de FAZZL. FAZZL no colabora con Vivaldi Technologies en Vitrail, y Vivaldi Technologies no patrocina, avala ni apoya el proyecto.

Vitrail requiere instalar por separado el navegador Vivaldi. El paquete solo contiene el mod y sus archivos. El nombre Vivaldi identifica el navegador compatible. El nombre y el logotipo de Vivaldi pertenecen a sus respectivos titulares.

La [licencia de uso personal](LICENSE) de FAZZL (en inglés; solo el texto original es vinculante) cubre el material de Vitrail que FAZZL tiene derecho a licenciar. Las marcas de Vivaldi y el resto de material de terceros siguen sujetos a sus propias condiciones. El software Vivaldi se rige por el [acuerdo de licencia de usuario final de Vivaldi](https://vivaldi.com/privacy/vivaldi-end-user-license-agreement/).

[Funcionamiento y desarrollo (en inglés)](DEVELOPMENT.md) · [Registro de cambios](CHANGELOG.md) · [Sitio web](https://www.fazzl.dev) · [Docs](https://www.fazzl.dev/docs) · [Aviso legal](https://www.fazzl.dev/imprint) · [Privacidad](https://www.fazzl.dev/privacy)
