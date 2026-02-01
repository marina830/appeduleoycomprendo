## Iniciar -->
1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

# APP EDU – CÓMO LEO Y COMPRENDO

Aplicación educativa móvil desarrollada con Expo y React Native.  
Su objetivo es acompañar el seguimiento de la lectura en voz alta y la comprensión lectora
de estudiantes de nivel primario, permitiendo registrar evidencias (audio e imágenes)
y realizar evaluaciones pedagógicas por parte del docente.

---

## 1. Descripción general

APP EDU es una aplicación *offline-first* pensada para contextos escolares reales,
incluyendo escuelas rurales o con conectividad limitada.

La app permite:

- Gestión de estudiantes por grado  
- Registro de entregas del estudiante:  
  - Audio (fluidez lectora)  
  - Imagen / foto (comprensión lectora)  
- Visualización de evidencias por parte del docente  
- Evaluación de fluidez lectora (entonación, pausa, intensidad, velocidad, precisión)  
- Evaluación de comprensión lectora (Verdadero / Falso)  
- Persistencia local de datos mediante SQLite  

---

## 2. Arquitectura general

Arquitectura basada en capas simples y desacopladas:

- **UI / Screens**  
  Pantallas construidas con React Native y Expo Router.

- **Routing**  
  Navegación declarativa mediante Expo Router.

- **Repositorios (Data Access Layer)**  
  Abstracción del acceso a datos mediante repositorios:  
  - studentsRepo  
  - submissionsRepo  

- **Persistencia**  
  Base de datos local SQLite (expo-sqlite).  
  Permite funcionamiento sin conexión a internet.

- **Multimedia**  
  - Audio: expo-av  
  - Imágenes: Image + URI local  

Esta arquitectura facilita:

- Escalabilidad  
- Mantenimiento  
- Separación clara de responsabilidades  

---

## 3. Estructura del proyecto (resumen)

```
/app
 ├─ docente/
 │   ├─ panel/
 │   │   ├─ grados/
 │   │   │   └─ estudiantes/
 │   │   │       └─ [alumno]/index.tsx
 │   │   └─ textos/
 ├─ estudiante/
 ├─ index.tsx

/db
 ├─ storage.ts
 ├─ studentsRepo.ts
 ├─ submissionsRepo.ts
```

---

## 4. Funcionalidad principal

### Flujo docente

1. Ingreso al Panel Docente  
2. Selección de grado  
3. Visualización de estudiantes  
   - Indicador visual si el estudiante tiene entregas  
4. Acceso a la ficha del estudiante  
5. Visualización de:  
   - Foto de comprensión lectora  
   - Audio de fluidez lectora  
6. Carga de evaluación pedagógica  
7. Guardado local de datos  

### Flujo estudiante (simplificado)

- Ingreso con usuario y clave  
- Realización de actividades  
- Envío de audio y foto como evidencias  

---

## 5. Consideraciones importantes de uso

- La aplicación **no implementa autenticación formal de docentes**.  
  El acceso al panel docente se asume controlado por el contexto institucional.

- Los datos de la institución (escuela, localidad, provincia)
  actualmente se muestran en blanco.  
  Están previstos para ser gestionados mediante variables de entorno
  o configuración futura.

- Todos los datos se almacenan localmente en el dispositivo.  
  No hay sincronización con servidores externos por el momento.

- El diseño prioriza la claridad pedagógica por sobre la complejidad técnica.

---

## 6. Decisiones pedagógicas

- Se evita el uso de términos negativos en las evaluaciones.  
- Las escalas de evaluación reflejan procesos de aprendizaje.  
- Se prioriza el seguimiento individual y formativo.  
- El docente accede a evidencias reales del proceso lector.  

---

## 7. Tecnologías utilizadas

- Expo  
- React Native  
- TypeScript  
- Expo Router  
- Expo SQLite  
- Expo AV  
- React Native Picker  

---

## 8. Estado del proyecto

Proyecto en desarrollo activo.  
Actualmente funcional en entorno local y dispositivos móviles.

Próximas mejoras posibles:

- Autenticación docente  
- Sincronización en la nube  
- Exportación de reportes  
- Configuración institucional dinámica  

---

## 9. Autoría

Proyecto desarrollado con fines educativos y pedagógicos,
integrando formación docente, gestión educativa y desarrollo de software.

Una app pensada desde la escuela real, para la escuela posible.
