# Columnas Azabaches NET

Un custom visual de Power BI con gráficos de barras horizontales de alto rendimiento con controles de formato extensos y animaciones D3.

## 📋 Descripción

**Columnas Azabaches NET** es un visual personalizado para Microsoft Power BI que proporciona:

- 📊 Gráficos de barras horizontales profesionales
- ⚡ Animaciones suaves con D3.js
- 🎨 Controles de formato extensos
- 📈 Optimización de rendimiento
- 🔧 Configuración granular de estilos

## 🚀 Características

- **Visualización de datos flexible** - Soporta múltiples series de datos
- **Animaciones D3** - Transiciones suaves y atractivas
- **Personalización avanzada** - Control total sobre colores, fuentes y espaciado
- **Responsive** - Se adapta a diferentes tamaños de visualización
- **API Power BI 5.8.0** - Compatible con las últimas versiones

## 📦 Instalación

### Requisitos previos

- Node.js (v14 o superior)
- npm o yarn
- Power BI Desktop

### Pasos de instalación

1. Clonar o descargar el repositorio
```bash
git clone <repository-url>
cd powerBIBarras
```

2. Instalar dependencias
```bash
npm install
```

3. Compilar el proyecto
```bash
npm run package
```

4. El archivo `.pbiviz` se generará en la carpeta `dist/`

## 🛠️ Desarrollo

### Comandos disponibles

```bash
# Iniciar servidor de desarrollo
npm run start

# Compilar y empaquetar para producción
npm run package

# Ejecutar linter
npm run lint

# Usar pbiviz directamente
npm run pbiviz
```

### Estructura del proyecto

```
src/
  ├── visual.ts        # Clase principal del visual
  ├── chart.ts         # Lógica de renderizado de gráficos
  ├── data.ts          # Procesamiento de datos
  ├── labels.ts        # Gestión de etiquetas
  ├── settings.ts      # Configuración del visual
  └── types.ts         # Definiciones de tipos
style/
  └── visual.less      # Estilos del visual
assets/
  └── icon.png         # Icono del visual
capabilities.json     # Definición de capacidades
pbiviz.json          # Configuración del visual
package.json         # Dependencias del proyecto
tsconfig.json        # Configuración de TypeScript
```

## 🎯 Uso en Power BI

1. Abrir Power BI Desktop
2. Importar el archivo `.pbiviz` desde `dist/`
3. Draggear el visual a una página del reporte
4. Configurar:
   - **Valores** - Arrastra tus medidas
   - **Ejes** - Arrastra dimensiones para el eje Y
   - **Formato** - Personaliza estilos y comportamiento

## 📚 Dependencias principales

- **d3** (^7.9.0) - Visualización de datos y animaciones
- **powerbi-visuals-api** (~5.8.0) - API de Power BI
- **powerbi-visuals-utils-formattingmodel** (6.0.4) - Herramientas de formato
- **powerbi-visuals-utils-interactivityutils** (^6.0.4) - Utilidades de interactividad
- **TypeScript** (5.5.4) - Lenguaje de desarrollo

## 🔧 Configuración

### Versión
Versión actual: **1.0.0.0**

### Autor
**Azabaches NET**
- Email: carlos@azabaches.net
- Sitio web: https://www.azabaches.net

## 📝 Notas de desarrollo

### Linting
El proyecto utiliza ESLint con configuración de Power BI Visuals:
```bash
npm run lint
```

### Build
El proyecto utiliza Webpack para bundling y optimización:
- Reporte de análisis disponible en `webpack.statistics.prod.html`
- Certificado autofirmado generado automáticamente en cada build

## ⚠️ Validaciones

El visual cumple con los requisitos básicos de Power BI. Se recomienda en futuras versiones implementar:

- Allow Interactions
- Color Palette
- Context Menu
- High Contrast Support
- Highlight Data
- Keyboard Navigation
- Landing Page
- Localizations
- Rendering Events
- Selection Across Visuals
- Tooltips

Consulta la [documentación oficial de Power BI](https://learn.microsoft.com/en-us/power-bi/developer/visuals/) para más detalles.

## 📄 Licencia

MIT

## 🤝 Soporte

Para reportar bugs o solicitar features, contacta a través de:
- Email: carlos@azabaches.net
- Sitio: https://www.azabaches.net

---

**Compilado exitosamente** ✨
