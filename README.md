```md
# Documentação Técnica: Aplicação Full-Stack de Lista de Tarefas (Java Spring Boot + JavaScript)

## 1. Visão Geral do Projeto

Este documento detalha o desenvolvimento de uma aplicação web de Lista de Tarefas (To-Do List). O objetivo foi construir uma aplicação **full-stack** com uma arquitetura desacoplada, consistindo em um backend (API) em Java e um frontend (interface) em JavaScript puro.

A arquitetura final é composta por:
* **Backend:** Uma API RESTful construída com **Java 17+** e o framework **Spring Boot**.
* **Frontend:** Uma interface de usuário (UI) estática (`index.html`, `style.css`, `script.js`) que consome a API.
* **Persistência:** Um banco de dados em memória **H2** gerenciado pelo **Spring Data JPA**.

---

## 2. Desenvolvimento do Backend (API REST)

O backend foi construído como um projeto Spring Boot, responsável por toda a lógica de negócios e persistência de dados.

### 2.1. Configuração do Projeto e Build (Maven)

O projeto foi inicializado via Spring Initializr, utilizando **Maven** como gerenciador de build. As dependências centrais no `pom.xml` são:

* **`spring-boot-starter-web`**: Fornece o servidor (Tomcat) e as funcionalidades para criar endpoints REST (`@RestController`).
* **`spring-boot-starter-data-jpa`**: Facilita a persistência de dados e implementa o padrão de repositório.
* **`h2` (Runtime)**: Adiciona o driver do banco de dados H2 em memória.

Durante a configuração, foram corrigidos diversos problemas de build no `pom.xml`:
* **`Unable to find... main class`**: Solucionado ao especificar a classe principal na seção `<properties>`.
* **`No plugin found for prefix 'spring-boot'`**: Solucionado garantindo que o plugin do Spring Boot estava presente na seção `<build>`.
* **`No POM in this directory`**: Um erro de execução, resolvido ao garantir que os comandos Maven (`mvn ...`) fossem executados no diretório raiz do projeto (onde o `pom.xml` reside).
* **Estrutura de Pastas**: A estrutura do projeto foi corrigida para que a pasta `src` (código-fonte) ficasse no mesmo nível do `pom.xml`, conforme a convenção padrão do Maven.

### 2.2. Camada de Modelo (Entidade)

A classe `Task.java` define a estrutura de dados (schema) da aplicação.

* **`@Entity`**: Anotação JPA que informa ao Spring que esta classe deve ser mapeada para uma tabela no banco de dados.
* **`@Id`**: Define o campo `id` como chave primária (PK).
* **`@GeneratedValue(strategy = GenerationType.IDENTITY)`**: Define a estratégia de geração da PK. **Escolha Técnica:** Usamos `IDENTITY` para delegar a geração do ID (autoincremento) diretamente ao banco de dados, o que é mais eficiente que a estratégia `AUTO` (padrão).
* **Campos**: `Long id`, `String text`, `boolean completed`. Usamos o wrapper `Long` para o ID, permitindo que o valor seja `null` antes da persistência.

### 2.3. Camada de Repositório (Interface)

A interface `TaskRepository.java` atua como a camada de acesso a dados (DAO).

* **`public interface TaskRepository extends JpaRepository<Task, Long>`**: Ao estender `JpaRepository`, o Spring Data JPA automaticamente fornece implementações para todos os métodos CRUD básicos (ex: `save()`, `findById()`, `findAll()`, `deleteById()`) em tempo de execução.
* **Escolha Técnica**: Isso abstrai completamente a necessidade de escrever SQL manual para operações simples.

### 2.4. Camada de Serviço (Lógica de Negócios)

A classe `TaskService.java` contém a lógica de negócios e coordena as operações.

* **`@Service`**: Define a classe como um componente de serviço gerenciado pelo Spring.
* **Injeção de Dependência**: O `TaskRepository` é injetado via construtor. **Escolha Técnica:** A injeção por construtor é preferida sobre `@Autowired` em campos, pois garante que a dependência é final e facilita os testes de unidade.
* **Métodos**:
    * `getAllTasks()`: Retorna `taskRepository.findAll()`.
    * `createTask(Task task)`: Retorna `taskRepository.save(task)`.
    * `updateTask(Long id, Task taskDetails)`: Utiliza `taskRepository.findById(id).orElseThrow(...)` para buscar a entidade ou lançar `EntityNotFoundException` se ela não existir.
    * `deleteTask(Long id)`: Verifica se a entidade existe com `existsById()` antes de chamar `deleteById()`.

### 2.5. Camada de Controle (API Endpoints)

A classe `TaskController.java` expõe a lógica de negócios para a web via HTTP.

* **`@RestController`**: Indica que os retornos dos métodos devem ser serializados diretamente em JSON.
* **`@RequestMapping("/api/tasks")`**: Define a rota base para todos os endpoints nesta classe.
* **`@CrossOrigin`**: **Escolha Técnica Crítica.** Esta anotação habilita o CORS (Cross-Origin Resource Sharing), permitindo que o frontend (rodando em uma origem diferente) acesse a API.
* **Endpoints**:
    * `getAllTasks()`: Mapeado para `GET /api/tasks`.
    * `createTask(@RequestBody Task task)`: Mapeado para `POST /api/tasks`. `@RequestBody` desserializa o JSON vindo do frontend para o objeto `Task`.
    * `updateTask(@PathVariable Long id, @RequestBody Task taskDetails)`: Mapeado para `PUT /api/tasks/{id}`. `@PathVariable` extrai o `id` da URL.
    * `deleteTask(@PathVariable Long id)`: Mapeado para `DELETE /api/tasks/{id}`.

---

## 3. Camada de Persistência (Banco de Dados H2)

* **Escolha Técnica:** Trocamos a dependência do `mysql-connector-j` pela do `h2`.
* **Motivo:** O H2 é um banco de dados em memória que o Spring Boot autoconfigura, ideal para desenvolvimento e testes rápidos.
* **Configuração (`application.properties`):**
    * `spring.h2.console.enabled=true`: Ativa o console web do H2.
    * `spring.datasource.url=jdbc:h2:mem:testdb`: **Ajuste Crítico.** Força um nome fixo (`testdb`), permitindo que o console H2 (`localhost:8080/h2-console`) e a aplicação se conectem ao *mesmo* banco de dados.

---

## 4. Desenvolvimento do Frontend (Interface JS)

O frontend foi desenvolvido como um projeto estático separado (`frontend/`).

* **`index.html`**: Contém a estrutura (DOM) da aplicação.
* **`style.css`**: Usado para a estilização da interface.
* **`script.js`**: Contém toda a lógica de interação e comunicação com a API.

### 4.1. Lógica de Interação (JavaScript)

O `script.js` foi refatorado de uma lógica simulada (usando um array local) para uma lógica real baseada em API, usando `fetch()` de forma assíncrona (`async/await`).

* **`API_URL`**: A constante `http://localhost:8080/api/tasks` foi definida como a base para todas as chamadas.
* **`carregarTarefas() (GET)`**:
    * Chamada no `DOMContentLoaded`.
    * Usa `fetch(API_URL)` para buscar o array de tarefas.
    * Itera sobre a resposta JSON (`tasks.forEach(...)`) e chama `renderizarTarefa(task)` para cada item.
* **`adicionarTarefa() (POST)`**:
    * Usa `fetch(API_URL, { method: 'POST', ... })`, enviando o objeto como JSON no `body`.
    * Renderiza a tarefa retornada pela API (que agora contém o ID gerado).
* **`excluirTarefa(id, liElemento) (DELETE)`**:
    * Usa `fetch(\`${API_URL}/${id}\`, { method: 'DELETE' })`.
    * Se a API retornar sucesso (`response.ok`), remove o `liElemento` do DOM.
* **`atualizarTarefa(task, textSpan) (PUT)`**:
    * Inverte o status `task.completed`.
    * Envia o objeto `tarefaAtualizada` *inteiro* para `fetch(\`${API_URL}/${id}\`, { method: 'PUT', ... })`.
    * Se a API confirmar, alterna a classe `.completed` no `textSpan`.
* **`renderizarTarefa(task)`**:
    * Função central que cria os elementos `<li>`, `<span>` e botões, atribuindo os `event listeners` de "Concluir" e "Excluir" a cada tarefa.

---

## 5. Conclusão

O projeto foi concluído com sucesso, resultando em uma aplicação full-stack funcional. O processo incluiu a configuração de um backend Spring Boot, a definição de uma API REST, a gestão da persistência com JPA/H2 e o consumo dessa API por um frontend JavaScript desacoplado.
```
