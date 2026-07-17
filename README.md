# Trabajo Grupal - Programación Distribuida
# Índice

* [1. Integrantes](#1-integrantes)
* [2. Arquitectura](#2-arquitectura)
* [3. Endpoints](#3-endpoints)
* [4. Health Checks](#4-health-checks)
* [5. Instrucciones de Ejecución](#5-instrucciones-de-ejecución)

  * [5.1 Local (Docker Compose)](#51-local-docker-compose)
  * [5.2 Kubernetes (Minikube)](#52-kubernetes-minikube)
  * [5.3 OpenShift](#53-openshift)
* [6. Verificación (CURL)](#6-verificación-curl)
* [7. Circuit Breaker](#7-circuit-breaker)
* [8. Métricas (Prometheus y Grafana)](#8-métricas-prometheus-y-grafana)
* [9. Capturas de Pantalla](#9-capturas-de-pantalla)

  * [Dashboard de Consul](#dashboard-de-consul)
  * [Aplicación Web](#aplicación-web)

    * [Página principal](#página-principal)
    * [Módulo Authors](#módulo-authors)
    * [Módulo Books](#módulo-books)
    * [Módulo Customers](#módulo-customers)
  * [Dashboard de Traefik](#dashboard-de-traefik)
  * [Monitoreo con Prometheus](#monitoreo-con-prometheus)

    * [Targets UP](#targets-up)
    * [Estado de los servicios](#estado-de-los-servicios)
    * [Métricas recolectadas](#métricas-recolectadas)
  * [Pruebas de Funcionamiento](#pruebas-de-funcionamiento)

    * [Servicio Authors](#servicio-authors)
    * [Servicio Books](#servicio-books)
    * [Servicio Customers](#servicio-customers)
* [10. Decisiones de Diseño](#10-decisiones-de-diseño)

  * [10.1 Patrón API Gateway y Enrutamiento Centralizado (Traefik)](#101-patrón-api-gateway-y-enrutamiento-centralizado-traefik)
  * [10.2 Registro y Descubrimiento Dinámico de Servicios (Consul Catalog)](#102-registro-y-descubrimiento-dinámico-de-servicios-consul-catalog)
  * [10.3 Resiliencia y Tolerancia a Fallos (Stork, Circuit Breaker y Fallback)](#103-resiliencia-y-tolerancia-a-fallos-stork-circuit-breaker-y-fallback)
  * [10.4 Observabilidad y Monitoreo Unificado (Prometheus y Grafana)](#104-observabilidad-y-monitoreo-unificado-prometheus-y-grafana)
  * [10.5 Arquitectura de Despliegue Segura (Twelve-Factor App & OpenShift SCC)](#105-arquitectura-de-despliegue-segura-twelve-factor-app--openshift-scc)
* [11. Configuración para OpenShift Developer Sandbox](#11-configuración-para-openshift-developer-sandbox)

## 1. Integrantes
- **Nombre**: Quinatoa Guerrero John Steven
- **Cédula**: 1751872399
- **Nombre**: Rodríguez Contreras Gabriela Lissette
- **Cédula**: 1750121178
- **Nombre**: Vergara Ortiz Dario Calixto
- **Cédula**: 1727317214

## 2. Arquitectura

```mermaid
graph TB
    subgraph Frontend
        WEB["app-web<br/>(Service + 1 Pod)<br/>React 19 + Vite 8<br/>:5173"]
    end

    subgraph Gateway
        TRAEFIK["Traefik 3.x<br/>(Service + 1 Pod)<br/>:80 / :8888"]
    end

    subgraph Microservicios
        AUTH["app-authors<br/>(Service + 2 Pods)<br/>Quarkus 3.37.2<br/>:8070"]
        BOOK["app-books<br/>(Service + 2 Pods)<br/>Quarkus 3.37.2<br/>:8080"]
        CUST["app-customers<br/>(Service + 2 Pods)<br/>Spring Boot 4.1.0<br/>:8090"]
    end

    subgraph Infra
        CONSUL["Consul 1.15<br/>(Service + 1 Pod)<br/>:8500"]
        DB["PostgreSQL 17<br/>(Service + PVC + 1 Pod)<br/>:5432"]
        PROM["Prometheus<br/>(Service + 1 Pod)<br/>:9090"]
    end

    WEB --> TRAEFIK
    TRAEFIK --> AUTH
    TRAEFIK --> BOOK
    TRAEFIK --> CUST

    AUTH --> DB
    BOOK --> DB
    CUST --> DB

    AUTH -.->|registra| CONSUL
    BOOK -.->|registra| CONSUL
    CUST -.->|registra| CONSUL

    BOOK -.->|"REST Client Stork + CircuitBreaker"| AUTH

    PROM -.->|scrape /q/metrics| AUTH
    PROM -.->|scrape /q/metrics| BOOK
    PROM -.->|scrape /actuator/prometheus| CUST
```

## 3. Endpoints

| Servicio | Método | Ruta | Código | Comportamiento |
|---|---|---|---|---|
| **app-authors** | GET | `/authors` | 200 | Lista de autores |
| | GET | `/authors/{id}` | 200/404 | Autor por ID |
| | GET | `/authors/find/{isbn}` | 200/500 | Autores por ISBN (falla simulada para CircuitBreaker) |
| | POST | `/authors` | 201 | Crear autor |
| | PUT | `/authors/{id}` | 200/404 | Actualizar autor |
| | DELETE | `/authors/{id}` | 204/404 | Eliminar autor |
| **app-books** | GET | `/books` | 200 | Lista de libros enriquecidos con Autores |
| | GET | `/books/{isbn}` | 200/404 | Libro por ISBN |
| | POST | `/books` | 201 | Crear libro |
| | PUT | `/books/{isbn}` | 200/404 | Actualizar libro |
| | DELETE | `/books/{isbn}` | 204/404 | Eliminar libro |
| **app-customers**| GET | `/customers` | 200 | Lista de clientes |
| | GET | `/customers?email={email}` | 200/404 | Filtrar por email |
| | GET | `/customers/{id}` | 200/404 | Cliente por ID |
| | POST | `/customers` | 201/400 | Crear cliente (valida email único) |
| | PUT | `/customers/{id}` | 200/404 | Actualizar cliente |
| | DELETE | `/customers/{id}` | 204/404 | Eliminar cliente |

## 4. Health Checks

| Servicio | URL | Framework | Tipo |
|---|---|---|---|
| app-authors | `/q/health/live` | MicroProfile Health | `@Liveness` |
| app-authors | `/q/health/ready` | MicroProfile Health | `@Readiness` |
| app-books | `/q/health/live` | MicroProfile Health | `@Liveness` |
| app-books | `/q/health/ready` | MicroProfile Health | `@Readiness` |
| app-customers | `/actuator/health/liveness` | Spring Boot Actuator | `LivenessState` |
| app-customers | `/actuator/health/readiness`| Spring Boot Actuator | `ReadinessState` |

## 5. Instrucciones de Ejecución

### 5.1 Local (Docker Compose)
1. Navegar a `deployment/docker-compose`
2. Construir e iniciar contenedores:
   ```bash
   docker-compose up --build
   ```
3. Acceder al frontend: `http://localhost:5173`
4. Acceder al dashboard de Traefik: `http://localhost:8888`
5. Acceder a Consul: `http://localhost:8500`

### 5.2 Kubernetes (Minikube)
1. Iniciar minikube:
   ```bash
   minikube start
   ```
2. Aplicar recursos:
   ```bash
   kubectl apply -f deployment/k8s/
   kubectl apply -f deployment/telemetria/
   ```
3. Obtener URL del frontend:
   ```bash
   minikube service app-web -n books-app --url
   ```

### 5.3 OpenShift
```bash
oc apply -f deployment/openshift/k8s/
oc apply -f deployment/openshift/telemetria/
oc create route edge --service=traefik -n books-app
oc get route -n books-app
```

## 6. Verificación (CURL)

```bash
# Autores
curl http://localhost/app-authors/authors

# Libros
curl http://localhost/app-books/books

# Clientes
curl http://localhost/app-customers/customers
```

## 7. Circuit Breaker
En `app-books`, la llamada a `/authors/find/{isbn}` está protegida por `@CircuitBreaker` y `@Fallback`.
Para probarlo:
1. **Detener el servicio de autores:** Escalar el deployment de `app-authors` a cero réplicas para forzar la caída del servicio y emular un fallo crítico:
   ```bash
   kubectl scale deploy app-authors --replicas=0 -n books-app
   ```
   *(Si pruebas desde docker-compose, puedes apagar el contenedor con `docker stop <id_contenedor>`)*.
2. **Verificar el Fallback:** Al llamar a la ruta `http://localhost/app-books/books`, el circuito detectará la caída, se abrirá, y ejecutará el método `@Fallback`. Esto devolverá en el DTO del autor el nombre `"no-disponible"` sin colgar la petición original.
3. **Verificar Health Check DOWN:** Al revisar el endpoint `http://localhost/app-books/q/health/ready`, este reportará el estado general como `DOWN`. Esto se debe a que la validación interna de `AuthorsServiceHealthCheck` detectará de inmediato que la conexión hacia `app-authors` falló.

## 8. Métricas (Prometheus y Grafana)
- Prometheus está configurado para recolectar métricas (scraping) de los servicios en `/q/metrics` y `/actuator/prometheus`.
- **En Local (Docker Compose):**
  - Prometheus corre de forma interna y no expone puertos al host por defecto.
  - Para visualizar las métricas de forma gráfica, accede a Grafana en **`http://localhost:3000`**.
  - Si necesitas acceder a Prometheus directamente, expón el puerto `9090:9090` en `docker-compose.yml`.
- **En Kubernetes (Minikube / OpenShift):**
  - Prometheus está expuesto como servicio en el namespace `books-app`.
  - Accede a la consola de Prometheus y a la vista de targets en `/targets` haciendo port-forward:
    ```bash
    kubectl port-forward svc/prometheus 9090:9090 -n books-app
    ```
    Y abriendo en el navegador: **`http://localhost:9090/targets`**

### Consultas de ejemplo (PromQL):
Una vez dentro del dashboard de Prometheus, puedes ejecutar las siguientes consultas de prueba para analizar el estado del ecosistema:
- **Total de peticiones HTTP en Quarkus:** `http_server_requests_seconds_count`
- **Total de peticiones HTTP en Spring Boot:** `http_server_requests_seconds_count{application="app-customers"}`
- **Memoria Heap usada en la JVM (Quarkus/Spring):** `jvm_memory_used_bytes{area="heap"}`
- **Uso global de CPU por proceso:** `process_cpu_usage`

## 9. Capturas de Pantalla

### Dashboard de Consul

<img width="886" alt="Dashboard de Consul" src="./screenshots/Dashboard%20de%20Consul.png" />

---

### Aplicación Web

#### Página principal

<img width="886" alt="Página principal" src="./screenshots/P%C3%A1gina%20principal.png" />

#### Módulo Authors

<img width="886" alt="Authors" src="./screenshots/Authors.png" />

#### Módulo Books

<img width="886" alt="Books" src="./screenshots/Books.png" />

#### Módulo Customers

<img width="886" alt="Customers" src="./screenshots/Customers.png" />

---

### Dashboard de Traefik

<img width="886" alt="Traefik Dashboard" src="./screenshots/Traefik%20Dashboard.png" />

---

### Monitoreo con Prometheus

####  targets UP

<img width="1763" height="1094" alt="image" src="./screenshots/Prometheus-up-1.png" />

<img width="1920" height="1020" alt="image" src="./screenshots/Prometheus-up-2.png" />


#### Estado de los servicios

<img width="886" alt="Prometheus - Estado de servicios" src="./screenshots/Prometheus%20-%20Estado%20de%20servicios.png" />

#### Métricas recolectadas

<img width="886" alt="Prometheus - Métricas" src="./screenshots/Prometheus%20-%20M%C3%A9tricas.png" />

---

### Pruebas de Funcionamiento

#### Servicio Authors

<img width="886" alt="Prueba Authors" src="./screenshots/Prueba%20Authors.png" />

#### Servicio Books

<img width="886" alt="Prueba Books" src="./screenshots/Prueba%20Books.png" />

#### Servicio Customers

<img width="886" alt="Prueba Customers" src="./screenshots/Prueba%20Customers.png" />

---

#### Salida de curl /q/health/live para cada servicio Quarkus.

#### Servicio Authors

<img width="800" height="425" alt="image" src="./screenshots/curl-autores-1.png" />

<img width="800" height="425" alt="image" src="./screenshots/curl-autores-2.jpg" />


#### Servicio Books

<img width="1920" height="1020" alt="image" src="./screenshots/curl-books-1.png" />

<img width="1920" height="1020" alt="image" src="./screenshots/curl-books-2.png" />

#### Salida de curl /actuator/health para app-customers.

#### Servicio Customers

<img width="1920" height="1020" alt="image" src="./screenshots/curl-customers-1.png" />

<img width="1920" height="1020" alt="image" src="./screenshots/curl-customers-2.png" />

## 10. Decisiones de Diseño

La arquitectura fue diseñada siguiendo principios de sistemas distribuidos modernos, con énfasis en la resiliencia y la escalabilidad. Además, se aplicó la metodología The Twelve-Factor App, permitiendo desarrollar una aplicación preparada para entornos en la nube mediante una adecuada gestión de la configuración, el aislamiento de dependencias y la ejecución independiente de los microservicios. Estas decisiones facilitan el despliegue, la escalabilidad y el monitoreo del sistema.

### 10.1. Patrón API Gateway y Enrutamiento Centralizado (Traefik)
Para simplificar la interacción del cliente (Frontend) con los microservicios, se implementó un API Gateway utilizando Traefik 3.x. 
* **Abstracción del Cliente:** El frontend no necesita conocer la topología de la red interna ni los puertos individuales de cada servicio (`app-authors:8070`, `app-books:8080`, `app-customers:8090`). En su lugar, realiza peticiones a un único punto de entrada utilizando prefijos de ruta como `/app-authors/*`, `/app-books/*` y `/app-customers/*`.
* **Manejo de CORS:** Al canalizar el tráfico a través del Gateway bajo el mismo dominio de origen (ej. mediante una Route de OpenShift o un host local unificado), se evitan por completo los problemas de CORS en el navegador. En OpenShift, Nginx en el contenedor frontend actúa como proxy reverso definitivo, redirigiendo las peticiones internas directamente a Traefik.

### 10.2. Registro y Descubrimiento Dinámico de Servicios (Consul Catalog)
En lugar de acoplar estáticamente las direcciones de los microservicios en la configuración de Traefik, se optó por un modelo dinámico basado en Consul 1.15.
* **Auto-registro:** Al inicializarse, cada réplica de los microservicios Quarkus (`app-authors` y `app-books` usando Vert.x Consul Client) y de Spring Boot (`app-customers` usando Spring Cloud Consul) se registra automáticamente en Consul enviando sus metadatos, IP y puerto.
* **Integración Traefik-Consul:** Traefik está configurado con el proveedor `consulcatalog`. Escucha constantemente a Consul y autodetecta los servicios activos y sus réplicas, aplicando balanceo de carga nativo de manera transparente (Round Robin) y actualizando el enrutamiento dinámicamente si se escalan o detienen réplicas.

### 10.3. Resiliencia y Tolerancia a Fallos (Stork, Circuit Breaker y Fallback)
En entornos distribuidos, los fallos en cascada son un riesgo latente. Para mitigarlos, la comunicación entre `app-books` y `app-authors` se diseñó con mecanismos de tolerancia a fallos de MicroProfile:
* **Client-Side Load Balancing (Stork):** `app-books` utiliza SmallRye Stork para resolver las ubicaciones de `app-authors` a través de Consul de manera programática, balanceando las peticiones a nivel de cliente antes de enviar el tráfico por HTTP.
* **Patrón Circuit Breaker (Disyuntor):** La llamada REST hacia `/authors/find/{isbn}` está decorada con `@CircuitBreaker`. Si el servicio de autores empieza a fallar repetidamente o se encuentra caído, el circuito se "abre", bloqueando llamadas subsiguientes para no saturar al servicio fallido y respondiendo inmediatamente sin penalización de tiempo de espera (Timeout).
* **Mecanismo de Fallback (Retorno Seguro):** En caso de fallo o circuito abierto, se ejecuta un método `@Fallback` que retorna un DTO con valores por defecto (ej. Nombre del autor como `"no-disponible"`). Esto garantiza que la caída de un servicio secundario no tire abajo el flujo principal de visualización de libros.

### 10.4. Observabilidad y Monitoreo Unificado (Prometheus y Grafana)
Siguiendo los estándares de producción, se implementó una infraestructura de telemetría completa:
* **Métricas Estandarizadas:** Los microservicios Quarkus exponen métricas nativas en `/q/metrics` y el servicio Spring Boot expone métricas a través de Spring Boot Actuator y Micrometer en `/actuator/prometheus`.
* **Scraping Centralizado:** Prometheus se encarga de recolectar estas métricas a intervalos definidos. En entornos locales, estas métricas se conectan directamente a dashboards de Grafana (`:3000`) para analizar de forma interactiva el consumo de recursos, número de peticiones HTTP, tiempos de respuesta y estado de los disyuntores.

### 10.5. Arquitectura de Despliegue Segura (Twelve-Factor App & OpenShift SCC)
La configuración de Kubernetes y OpenShift se rige bajo los principios de *Twelve-Factor App*:
* **Inyección de Configuración:** Toda variable de entorno, credenciales de base de datos y endpoints de servicios externos se desacoplaron del código y se inyectan dinámicamente mediante ConfigMaps y Secrets.
* **Políticas Non-Root (Seguridad de OpenShift):** Para cumplir con las estrictas restricciones de seguridad (Security Context Constraints - SCC) de OpenShift Sandbox, se adaptaron las imágenes y recursos: se utilizó PostgreSQL de Bitnami (no root), Nginx sin privilegios corriendo en el puerto `8080` para el Frontend, y volúmenes temporales `emptyDir: {}` para Prometheus para garantizar permisos de escritura de datos sin requerir accesos de superusuario.

### 10.6. Arquitectura del Frontend (React + Redux)
El desarrollo de la SPA (`app-web`) se sustentó en las siguientes decisiones de diseño para garantizar la reactividad y mantenibilidad:
* **Estado Global con Redux Toolkit:** Dado que las entidades de la aplicación (Autores, Libros, Clientes) son compartidas y tienen dependencias entre distintas vistas (ej. los libros consumen el listado de autores), se justificó el uso de un estado global centralizado. Esto evita el anti-patrón de "prop drilling" y permite reaccionar de manera inmediata a las mutaciones en la API (crear/editar/borrar) mediante una sincronización reactiva de la interfaz.
* **Manejo Centralizado de Peticiones y Errores:** Se configuró una instancia central de **Axios** apoyada en *Interceptors* globales. Cualquier error de red, timeout o código de error HTTP se captura en un solo punto, disparando notificaciones visuales automáticas (`react-toastify`) sin contaminar el código de cada página.
* **Estructura de Componentes Altamente Modular:** Se aplicó una estricta separación de responsabilidades dividiendo el proyecto en carpetas especializadas: `services/` (lógica de red y métricas), `store/` (slices y lógica de negocio Redux), `pages/` (vistas principales orquestadas por React Router DOM v7) y `components/` (elementos agnósticos y reutilizables como Modales, Spinners y diálogos de confirmación).
  
## 11. Configuración para OpenShift Developer Sandbox
- **OpenShift Sandbox (Despliegue Completo):**
  Para desplegar toda la infraestructura, bases de datos y microservicios con un solo comando:
  `oc apply -f deployment/openshift/k8s/`
  
  Para destruir y borrar todo el clúster con un solo comando (muy útil para limpiar el entorno):
  `oc delete -f deployment/openshift/k8s/`

Durante el despliegue en OpenShift Developer Sandbox, se identificó que las imágenes oficiales de PostgreSQL y Consul intentan ejecutarse con el usuario `root` o requieren permisos especiales durante su inicialización. Debido a las estrictas políticas de seguridad de OpenShift (Security Context Constraints - SCC), dichas imágenes arrojaban errores como `CreateContainerError`.

**Soluciones aplicadas:**
1. **PostgreSQL**: Se migró a la imagen `bitnami/postgresql:latest`, diseñada bajo el principio "non-root", siendo totalmente compatible con entornos altamente securizados.
2. **Consul**: Se mantuvo la imagen oficial `consul:1.15.4` (cumpliendo estrictamente el requerimiento), pero se modificó el `command` en Kubernetes a `["consul", "agent", "-dev"...]`. Esto puentea el script de inicialización (`docker-entrypoint.sh`) que causaba el error de permisos, ejecutando el binario directamente en memoria con el usuario seguro que OpenShift asigna aleatoriamente.
3. **Traefik**: La imagen oficial intenta abrir el puerto `80` por defecto. En sistemas Linux y OpenShift, abrir puertos menores a 1024 requiere permisos de root (`CAP_NET_BIND_SERVICE`). Para evitar el error de `permission denied`, se configuró explícitamente el entrypoint de Traefik para usar el puerto `8000` internamente, exponiéndolo a través del Service en el puerto 80.
4. **Prometheus**: La imagen oficial (`prom/prometheus`) falla en OpenShift (CrashLoopBackOff) porque intenta escribir sus datos en un directorio protegido (`/prometheus`). Para solucionarlo de forma elegante sin cambiar la imagen, se adjuntó un volumen efímero nativo (`emptyDir: {}`) montado en dicha ruta. Kubernetes garantiza automáticamente que los volúmenes `emptyDir` tengan permisos de escritura para el usuario aleatorio de OpenShift.
5. **Frontend (app-web)**: La imagen oficial de Nginx (`nginx:alpine`) requiere acceso root para ejecutarse y enlazarse al puerto 80. Se modificó el `Dockerfile` base a `nginxinc/nginx-unprivileged:alpine` y se actualizó `nginx.conf` para escuchar en el puerto `8080`, permitiendo su correcta ejecución bajo las políticas de OpenShift.
6. **Arquitectura Frontend y CORS**: Originalmente el código de React tenía configurado `baseURL: 'http://localhost'` para las APIs. Para que funcione nativamente en OpenShift sin errores de CORS, se ajustó la arquitectura para que **Nginx actúe como el Proxy Reverso definitivo**. Nginx intercepta las peticiones que hace la aplicación React (`/app-authors`, etc.) y las redirige hacia la red interna de Kubernetes (`http://traefik:80`). De esta manera, el Frontend y las APIs operan bajo el mismo dominio de la `Route` principal, evitando completamente las restricciones de CORS del navegador.
7. **Namespaces**: Se retiró la declaración estática del namespace `books-app` en todos los manifiestos de OpenShift para permitir el despliegue dinámico sin errores de permisos en cualquier proyecto asignado.
