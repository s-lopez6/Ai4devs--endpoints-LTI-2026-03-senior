## Prompt 1. Github Copilot, Auto

```
Actúa como un desarrollador Backend Senior experto en Node.js y Express.

Necesito crear un nuevo endpoint siguiendo estrictamente los estándares de diseño de código, patrones de arquitectura (como Clean Architecture, Controller-Service-Repository, etc.) y las buenas prácticas del proyecto existente.

### 1. Requisitos del Endpoint

- **Método y Ruta:** GET /positions/:id/candidates
- **Descripción:** Recoge todos los candidatos que están en proceso para una posición específica (`positionID`). Es decir, todas las aplicaciones asociadas a ese `positionID`.
- **Información requerida en la respuesta:**
  1. Nombre completo del candidato (campo proveniente de la tabla/entidad `candidate`).
  2. `current_interview_step`: Fase actual del proceso en la que se encuentra el candidato (campo de la tabla/entidad `application`).
  3. `average_score`: La puntuación media de las entrevistas completadas por el candidato. Ten en cuenta que cada entrevista (`interview`) realizada tiene un campo `score`.

### 2. Código de Referencia (Estándares del Proyecto)

Para que entiendas cómo estructurar los controladores, servicios, repositorios y respuestas, básate en el código existente del proyecto
```

## Prompt 2. Github Copilot, Auto

```
Perfecto. Ahora necesito implementar un nuevo endpoint.

1. Requisitos del Endpoint
Método y Ruta: PUT /candidates/:id/stage
Descripción: Actualiza la fase o etapa actual del proceso de entrevista en la que se encuentra un candidato específico.
Entrada (Request):
id (parámetro de ruta): El identificador del candidato o de su aplicación activa.
stage (en el body): El nuevo nombre o ID de la etapa a la que se mueve el candidato (por ejemplo: "Technical Interview", "HR Round", "Hired", "Rejected").
Lógica de negocio a considerar:
Debe verificar si el candidato (o su aplicación) existe antes de actualizar.
[Opcional] Valida que la nueva etapa sea una transición permitida o que pertenezca a un listado válido (Enum).
La actualización impacta directamente en el campo current_interview_step de la tabla/entidad application vinculada a ese candidato.
```
