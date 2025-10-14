# S5.02 - Aplicación de Mascotas Virtuales

---

# 🐉 Aplicación de Mascotas Virtuales

---

## 🎯 Objetivos

* Comprender el proceso de **utilización de IA** para generar código y desarrollar la capacidad de **analizar y ajustar** el código generado.  
* Implementar un **backend funcional** en **Java Spring Boot** con **JPA** y conexión a **MySQL**.  
* Conectar el backend con un **frontend generado mediante IA (V0)** en **React**.  
* Gestionar la autenticación y los **roles de usuario** (`ROLE_USER`, `ROLE_ADMIN`) utilizando **JWT**.  
* Documentar correctamente la API (Swagger, README, etc.) y reflexionar sobre el proceso de aprendizaje.

---

## 🔹 Descripción

En este proyecto se desarrolla una **aplicación de mascotas virtuales**, donde los usuarios pueden **crear, cuidar y personalizar** sus propias criaturas digitales.  

El proyecto combina la generación de código asistido por IA para el **frontend**, con un **backend estructurado en Java Spring Boot y JPA**, conectado a una **base de datos MySQL**.  

Además, se ha diseñado una **interfaz moderna y responsiva** en React utilizando **V0**, una herramienta de diseño impulsada por IA.

---

## ☁️ Arquitectura General

El sistema está compuesto por dos partes principales:

* **Backend (Java Spring Boot + JPA + MySQL):**  
  Gestiona la lógica de negocio, la persistencia de datos y la autenticación de usuarios.  
  Incluye endpoints protegidos por JWT y roles diferenciados para usuarios y administradores.

* **Frontend (React + V0):**  
  Desarrollado con la asistencia de IA, ofrece una experiencia visual dinámica y colorida, donde los usuarios pueden interactuar con sus mascotas virtuales y personalizarlas a su gusto.

Ambos módulos se comunican mediante una **API RESTful** documentada con **Swagger**.

---

## 🔹 Nivel 1

### 📘 Implementación del Backend y Conexión con el Frontend

Este primer nivel se centra en la creación de la API principal en Spring Boot, junto con la integración básica del frontend generado por IA.

### **Requisitos:**

* **Desarrollo con Spring Boot y JPA:**  
  Implementación de una estructura sólida para la gestión de usuarios y mascotas.  
* **Autenticación y Roles:**  
  Sistema de seguridad mediante JWT con control de permisos (`ROLE_USER` y `ROLE_ADMIN`).  
* **CRUD Completo para Mascotas Virtuales:**  
  - Crear nuevas mascotas.  
  - Consultar mascotas existentes.  
  - Actualizar información o estado.  
  - Eliminar mascotas.  
* **Endpoints protegidos:**  
  Los usuarios solo pueden acceder a sus propias mascotas; los administradores pueden gestionar todas.  
* **Conexión con Frontend (React + V0):**  
  Integración de llamadas API REST al backend para registro, login y gestión de mascotas.  
* **Documentación con Swagger:**  
  Documentación automática generada desde el backend para facilitar las pruebas y la integración.

---

### **Endpoints principales:**

| Funcionalidad | Método | Endpoint |
|----------------|---------|-----------|
| Registro de usuario | POST | `/auth/register` |
| Inicio de sesión | POST | `/auth/login` |
| Obtener todas las mascotas | GET | `/pets` |
| Crear nueva mascota | POST | `/pets` |
| Actualizar mascota | PUT | `/pets/{id}` |
| Eliminar mascota | DELETE | `/pets/{id}` |
| Obtener mascotas por usuario | GET | `/users/{id}/pets` |

---

## 🔹 Nivel 2

### 📘 Seguridad, Logging y Mejora del Rendimiento

En este nivel se introducen mejoras en la seguridad, trazabilidad y rendimiento de la aplicación.

### **Implementaciones:**

* **Middleware de Autorización:**  
  Validación del token JWT y verificación del rol del usuario antes de acceder a recursos protegidos.  

* **Sistema de Logging:**  
  Integración de **SLF4J** para registrar eventos importantes, peticiones y errores.  
  Esto permite un seguimiento claro del comportamiento del sistema y facilita la depuración.

* **Implementación de Caché:**  
  Almacenamiento temporal de datos de uso frecuente (como configuraciones de usuario y estados de mascotas) para optimizar el rendimiento.

---

### **Pasos Principales:**

1. Configurar e integrar SLF4J en el proyecto.  
2. Añadir logs en los controladores, servicios y capas de acceso a datos.  
3. Configurar niveles de log (INFO, DEBUG, ERROR).  
4. Implementar un sistema básico de caché utilizando **Spring Cache** sobre los endpoints más consultados.  

---

## 🔹 Nivel 3

### 📘 Pruebas de Integración y Validación de la Aplicación

En este nivel se busca asegurar el correcto funcionamiento conjunto de todos los componentes del sistema.

### **Pruebas de Integración:**

* Validar la comunicación entre las capas **Controller**, **Service** y **Repository**.  
* Comprobar que las peticiones desde el frontend se reciben y responden correctamente desde el backend.  
* Verificar que las operaciones de CRUD funcionan sobre la base de datos MySQL.  
* Asegurar que el sistema de roles y autenticación responde adecuadamente ante intentos de acceso no autorizado.

Se han utilizado **JUnit** y **Mockito** para garantizar la fiabilidad del código.

---

## 🛠️ Tecnologías Utilizadas

Este proyecto combina tecnologías modernas tanto en el backend como en el frontend:

* **Java 17**
* **Spring Boot 3**
* **Spring Data JPA**
* **Spring Security + JWT**
* **MySQL (instancia en Clever)**
* **Render (instancia del backend publicada)**
* **React (con V0 IA para diseño de componentes)**
* **Swagger / OpenAPI**
* **JUnit & Mockito**
* **Postman**
* **SLF4J / Logback**
* **Spring Cache caffeine**
* **Poedit**
---

## ☁️ Servicios en la Nube para la Conectividad

Para asegurar la correcta funcionalidad y consistencia de la imagen Docker en cualquier entorno, hemos optado por utilizar servicios de bases de datos en la nube en lugar de contenedores de bases de datos locales.

---

* **Clever Cloud:** Se ha seleccionado para la base de datos **MySQL**. Similar a Mongo Atlas, Clever Cloud proporciona una solución robusta y gestionada para la base de datos relacional. Esto nos permite asegurar que la conexión y las operaciones de MySQL funcionen de manera fiable y consistente, independientemente del entorno en el que se ejecute el contenedor Docker de la aplicación.

El uso de estos servicios externos permite que la imagen Docker de la aplicación sea **independiente** de las bases de datos, lo que simplifica la configuración y el despliegue, y nos asegura que la aplicación se comportará de la misma manera en todos los entornos previstos.

---

## ⚙️ Instalación & Ejecución

### 📋 Requisitos

Para ejecutar el proyecto es necesario contar con:

* **Java JDK 17 o superior**
* **Maven**
* **MySQL Server**
* **Node.js y npm (para el frontend)**
* **IDE recomendado:** IntelliJ IDEA o VSCode
* **Render** Opcionalmente para poder tener nuestro entorno en ejecución en remoto

---

### 🧩 Backend (Spring Boot)

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/DiegoBalaguer/S0502-VirtualPetWebApplication.git
   ```

2. Importar el proyecto en tu IDE como **Maven Project**.

3. Configurar el archivo `application.properties` con tus credenciales de MySQL:

   ```properties
   spring.datasource.url=jdbc:mysql://localhost:3306/mascotas_virtuales
   spring.datasource.username=root
   spring.datasource.password=tu_contraseña
   spring.jpa.hibernate.ddl-auto=update
   spring.jpa.show-sql=true
   jwt.secret=tu_clave_secreta
   ```

4. Ejecutar la aplicación:

   ```bash
   mvn spring-boot:run
   ```

5. Acceder a la documentación Swagger:

   🔗 [http://localhost:8080/swagger-ui/index.html](http://localhost:8080/swagger-ui/index.html)

---

### 💻 Frontend (React con V0)

1. Entrar a la carpeta del frontend:

   ```bash
   cd frontend
   ```

2. Instalar las dependencias:

   ```bash
   npm install
   ```

3. Iniciar el servidor de desarrollo:

   ```bash
   npm start
   ```

4. Acceder en el navegador a:

   🔗 [http://localhost:3000](http://localhost:3000)

---

## 🌐 Despliegue

El proyecto está preparado para su despliegue tanto en entornos locales como en servidores remotos.

**Opciones recomendadas:**
* **Render o Railway** para el backend Java.
* **Vercel o Netlify** para el frontend React.

Antes del despliegue, se deben configurar las variables de entorno (`JWT_SECRET`, `DB_URL`, `DB_USER`, `DB_PASSWORD`).

---

## 📦 Repositorio

Puedes consultar el código fuente completo del proyecto en GitHub:

🔗 👉 [https://github.com/DiegoBalaguer/S0502-VirtualPetWebApplication.git](https://github.com/tuusuario/virtual-pets-app)

---

## 💬 Reflexión del Proceso de Aprendizaje

Durante el desarrollo del proyecto, se ha profundizado en el uso de **IA generativa (V0)** para asistir en la creación del frontend, experimentando con prompts iterativos y analizando los resultados obtenidos.  
El principal aprendizaje ha sido comprender **cómo la IA puede integrarse en el proceso de desarrollo**, actuando como una herramienta de apoyo creativo y técnico.  

Asimismo, se ha reforzado el dominio de **Spring Boot**, **JPA**, **seguridad con JWT** y **documentación de APIs**, así como la importancia de una buena estructura de código y del control de versiones mediante GitHub.

---

## ✅ Notas del Autor

Este proyecto forma parte del proceso de aprendizaje sobre el uso de **inteligencia artificial aplicada al desarrollo web**.  
No se busca únicamente un resultado funcional, sino la comprensión profunda del proceso de **generación asistida, análisis y adaptación del código IA**.

¡Feliz programación y que tus mascotas virtuales prosperen! 🐾🚀
