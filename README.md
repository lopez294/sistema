# Sistema de Proveedor Electrónico

Un sistema completo de gestión para tiendas y proveedores electrónicos, desarrollado con HTML, CSS y JavaScript puro.

## 🚀 Características Principales

### 📦 Alta de Productos
- **Registro simplificado**: Solo nombre, precio y stock inicial
- **Gestión de categorías**: Sistema dinámico para agregar/eliminar categorías
- **Códigos de barras/QR**: Generación automática o escaneo manual
- **Sin campos innecesarios**: Eliminados ubicación y descripción para mayor rapidez

### 🛒 Sistema de Ventas
- **Edición en tiempo real**: Modificar precio y cantidad antes de agregar al carrito
- **Descuentos personalizables**: Opciones del 5%, 10% y 15%
- **Carrito inteligente**: Control de stock y cálculos automáticos
- **Generación de facturas**: Sistema completo de facturación

### 👥 Gestión de Clientes
- **Registro completo**: Nombre, email, teléfono, dirección y RFC
- **Base de datos local**: Almacenamiento persistente en el navegador
- **Búsqueda rápida**: Acceso inmediato a información del cliente

### 📋 Sistema de Apartados
- **Productos flexibles**: Seleccionar de inventario o escribir nombre personalizado
- **Cálculo de descuentos**: Aplicar descuentos del 5% al 15% en tiempo real
- **Control de pagos**: Seguimiento de montos pagados y pendientes
- **Fechas de vencimiento**: Alertas automáticas para apartados vencidos

### 💰 Control de Gastos
- **Presupuesto mensual**: Configuración y modificación en tiempo real
- **Categorización**: Organización por tipo de gasto
- **Seguimiento visual**: Barras de progreso y alertas automáticas
- **Alertas inteligentes**: Notificaciones cuando se supera el presupuesto

### 📊 Inventario en Tiempo Real
- **Actualización automática**: Stock se actualiza con cada venta
- **Búsqueda avanzada**: Filtros por categoría y nombre
- **Estado del stock**: Indicadores visuales para stock bajo y agotado
- **Escáner QR**: Lectura de códigos para identificación rápida

## 🎯 Funcionalidades Destacadas

### Descuentos Inteligentes
- **Ventas**: Aplicar descuentos del 5%, 10% o 15% antes de completar la venta
- **Apartados**: Calcular descuentos en productos personalizados
- **Cálculos automáticos**: Subtotal, descuento y total se actualizan en tiempo real

### Gestión de Categorías
- **Agregar nuevas**: Campo de texto para nuevas categorías
- **Eliminar existentes**: Botón de eliminación con confirmación
- **Actualización dinámica**: Los cambios se reflejan inmediatamente en todo el sistema

### Facturación Profesional
- **Generación automática**: Crear facturas desde el carrito de ventas
- **Formato profesional**: Encabezado, items y resumen de totales
- **Impresión**: Función de impresión optimizada para papel
- **Historial**: Almacenamiento de todas las ventas realizadas

## 🛠️ Tecnologías Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript ES6+
- **Almacenamiento**: LocalStorage para persistencia de datos
- **Escáner QR**: jsQR library para lectura de códigos
- **Iconos**: Font Awesome para interfaz moderna
- **Responsive**: Diseño adaptable a diferentes dispositivos

## 📱 Características de Usabilidad

- **Interfaz intuitiva**: Navegación clara entre secciones
- **Validaciones**: Verificación de datos en tiempo real
- **Alertas visuales**: Notificaciones para confirmar acciones
- **Accesibilidad**: Soporte para navegación por teclado
- **Responsive**: Funciona en dispositivos móviles y de escritorio

## 🔧 Instalación y Uso

1. **Descargar archivos**: Clonar o descargar el repositorio
2. **Abrir en navegador**: Abrir `index.html` en cualquier navegador moderno
3. **Comenzar a usar**: El sistema está listo para usar inmediatamente

## 📊 Estructura de Datos

### Productos
```javascript
{
  id: "timestamp",
  name: "Nombre del producto",
  category: "Categoría",
  price: 99.99,
  stock: 10,
  location: "Ubicación",
  description: "Descripción",
  barcode: "Código único",
  createdAt: "Fecha de creación"
}
```

### Ventas
```javascript
{
  id: "timestamp",
  items: [array de productos],
  subtotal: 199.98,
  discount: 19.99,
  total: 179.99,
  date: "Fecha de venta"
}
```

### Apartados
```javascript
{
  id: "timestamp",
  clientId: "ID del cliente",
  clientName: "Nombre del cliente",
  productName: "Nombre del producto",
  productPrice: 99.99,
  amount: 20.00,
  remainingAmount: 79.99,
  dueDate: "Fecha de vencimiento"
}
```

## 🚀 Próximas Funcionalidades

- [ ] Exportación de datos a Excel/CSV
- [ ] Sistema de usuarios y permisos
- [ ] Backup en la nube
- [ ] Reportes avanzados
- [ ] Integración con sistemas de pago
- [ ] App móvil nativa

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request para sugerencias y mejoras.

## 📄 Licencia

Este proyecto está bajo la Licencia MIT. Ver el archivo LICENSE para más detalles.

## 📞 Soporte

Para soporte técnico o preguntas, por favor abre un issue en el repositorio.

---

**Desarrollado con ❤️ para facilitar la gestión de tiendas electrónicas**

