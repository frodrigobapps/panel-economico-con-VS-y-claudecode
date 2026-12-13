# Panel Económico — Bolsas del mundo e IBEX 35

Una aplicación web local (sin dependencias, solo Node.js) para ver de un vistazo
el estado de la economía mundial y de las bolsas, con especial detalle en la
bolsa española.

## Cómo arrancarla

Requisitos: **Node.js 18 o superior** instalado. No hay que instalar nada más
(no usa paquetes externos ni claves/bases de datos).

```bat
cd "C:\claude code visual studio\panel-economico"
node server.js
```

Abre en el navegador: **http://localhost:4317**

(Opcional: `npm start` hace lo mismo. Para comprobar la sintaxis:
`npm run check`.)

> ⚠ Hay que abrir la dirección `http://localhost:4317`, **no** el archivo
> `index.html` directamente (`file://`). Si la abres como archivo, la página
> se muestra con datos de demostración y un aviso amarillo, porque el navegador
> no puede contactar con el servidor de datos.

Servidor solo en red local: si quieres usar otro puerto,
`set PORT=8080` (Windows cmd/PowerShell) antes de `node server.js`.

## Qué incluye

- **Panorámica del día**: tarjetas del IBEX 35, Euro Stoxx 50, S&P 500, Nasdaq,
  Dow Jones y Nikkei; resumen automático en texto («Resumen de hoy») generado
  a partir de los datos del momento.
- **Sentimiento global** (0–100: Miedo → Codicia/Euforia): combina la variación
  media de los grandes índices, el VIX y la amplitud del mercado
  (cuántos valores suben frente a los que bajan), con mayor/menor subida del día.
- **Buscador** (arriba a la derecha): busca por nombre o ticker («Iberdrola»,
  «Apple», «BBVA», «^IBEX», «AAPL»…) con teclado (↑ ↓ Intro). Al elegir un valor
  ves su gráfico detallado.
- **Gráfico de detalle** de cualquier valor: plazos 1D/5D/1M/3M/6M/1A/5A,
  cursor con valores exactos, cierre anterior, máximo/mínimo del día, posición
  en el rango de 52 semanas y volumen. Botón de favorito (estrella) guardado en
  el navegador.
- **Bolsa española (IBEX 35)**: mapa de calor por variación del día, tabla
  ordenable (nombre/precio/hoy %), chispa de los últimos 5 días, posición en el
  rango de 52 semanas, botón de favorito por fila y **exportación a CSV**.
- **Índices del mundo** por regiones: España y Europa (IBEX, Euro Stoxx 50 y
  600, DAX, CAC 40, FTSE 100, SMI, AEX…), América (S&P 500, Nasdaq, Dow,
  Russell 2000, TSX, IPC, Bovespa), Asia-Pacífico (Nikkei, Hang Seng, Shanghai,
  KOSPI, Taiwán, Australia, Nifty) y referencias globales (MSCI ACWI/World/
  Emerging y VIX).
- **Grandes empresas mundiales**: Apple, Microsoft, Nvidia, Alphabet, Amazon,
  Tesla, Berkshire, JPMorgan, LVMH, ASML, TSMC, Samsung, Toyota, Tencent…
  con filtro por sector (Tecnología, Finanzas, Consumo, Europa/Asia).
- **Materias primas** (Brent, WTI, oro, plata, cobre, gas natural, maíz, soja),
  **divisas** (euro/dólar y principales pares), **tipos y volatilidad**
  (bonos EE. UU. 3m/5a/10a/30a, VIX, ETF de bonos) y **criptomonedas**
  (Bitcoin, Ethereum, Solana, XRP, Dogecoin, Cardano).
- **Lectura macro**: tarjetas que interpretan la curva de tipos de EE. UU.
  (10a vs 3m), el VIX, el petróleo, el oro, el euro frente al dólar y el pulso
  mundo vs. emergentes, todo inferido de los precios de mercado.
- **Comparador de índices**: evolución relativa base 100 en 1M/3M/6M/1A
  (hasta 4 índices a la vez) con leyenda, variantes por plazo y cursor.
- **Cinta de cotizaciones** en movimiento, **relojes de las principales plazas**
  (Madrid, Londres, Nueva York, Tokio) con indicador de mercado abierto/cerrado
  y **actualización automática cada 60 segundos**.

## Publicarla en internet (GitHub + Vercel) — la forma más fácil

La web ya está preparada para Vercel: no hay que instalar dependencias ni
configurar variables. Solo hay que subir esta carpeta a GitHub y conectar el
repositorio con Vercel. A partir de ahí, cada vez que subas un cambio a
GitHub, Vercel lo publica automáticamente.

1. **Sube la carpeta a GitHub**
   - Crea un repositorio nuevo en <https://github.com/new> (puede ser
     **privado**; la web seguirá siendo pública por su URL de Vercel).
     Nombre sugerido: `panel-economico`. **No** le añadas README ni licencia
     si ya vas a subir esta carpeta: déjalo vacío.
   - En esta carpeta:
     ```bat
     git init
     git add .
     git commit -m "Panel Económico — primera versión"
     git branch -M main
     git remote add origin https://github.com/TU_USUARIO/panel-economico.git
     git push -u origin main
     ```
     (La primera vez, Git te pedirá iniciar sesión en GitHub en el navegador.)
2. **Conéctalo con Vercel**
   - Entra en <https://vercel.com/new> con tu cuenta de Vercel.
   - Elige **Import Git Repository** y selecciona `panel-economico`.
   - Deja la configuración por defecto (Framework: *Other*, sin build
     command) y pulsa **Deploy**.
   - En 1–2 minutos tendrás la dirección pública, por ejemplo
     `https://panel-economico.vercel.app`, con la web y los datos en vivo.

Comprobación rápida tras publicar: abre la URL y espera unos segundos; si
todo va bien, aparece el aviso «Datos en vivo» y no el de «modo demo».

> Nota: Yahoo Finance es un servicio público sin clave. Si en algún momento
> Yahoo limita las peticiones desde la nube, la app muestra el modo demo
> automáticamente en vez de quedarse en blanco.

## Cómo funciona / fuente de datos

- `lib/market.js`: lógica compartida que actúa de intermediario con Yahoo
  Finance (el navegador no puede llamar a Yahoo directamente por CORS).
  Guarda una caché de 45 s para no saturar la fuente. Endpoints propios:
  `/api/quotes`, `/api/chart`, `/api/search`, `/api/health`.
- `server.js`: servidor local (solo librería estándar) que sirve la página y
  usa esa misma lógica. Solo se usa en tu ordenador.
- `api/*.js` + `vercel.json`: las mismas funciones como *serverless* en
  Vercel (una por endpoint, región Frankfurt, 60 s máx.). Así la app
  funciona igual en local y en internet.
- `public/index.html`, `public/styles.css`, `public/app.js`: interfaz en
  HTML/CSS/JS puro, sin frameworks ni compilación. Gráficos dibujados en
  `<canvas>` (con soporte de pantallas de alta resolución).
- **Sin claves API**: usa los datos públicos de Yahoo Finance, que pueden
  venir **con retraso** respecto a la bolsa en tiempo real. Es información
  orientativa, no asesoramiento de inversión.
