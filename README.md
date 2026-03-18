# ProjetoNuvemCompleto

Projeto fullstack de To-Do List com:
- Front-end HTML, CSS e JavaScript
- Back-end Java Spring Boot
- Docker Compose para subir tudo junto
- Front na porta **8080**
- Back na porta **25000**

## Estrutura

- `frontend/` -> interface web
- `backend/` -> API Spring Boot
- `docker-compose.yml` -> sobe os 2 containers juntos

## Rotas da API

- `GET /tasks` -> listar tarefas
- `GET /tasks/{id}` -> buscar tarefa por id
- `POST /tasks` -> criar tarefa
- `PUT /tasks/{id}` -> atualizar título/status
- `PATCH /tasks/{id}/toggle` -> marcar ou desmarcar como concluída
- `DELETE /tasks/{id}` -> excluir tarefa

## Como rodar com Docker Compose

Na pasta raiz do projeto, rode:

```bash
docker compose up --build
```

Depois abra no navegador:

```bash
http://localhost:8080
```

## Como funciona a ligação do front com o back

O front chama rotas relativas como `/tasks`.

O Nginx do front recebe essa chamada e encaminha para o container do back-end em:

```text
http://backend:25000/tasks
```

Assim:
- o navegador acessa só a porta **8080**
- o back-end continua atrás do front
- o fluxo fica mais correto para subir em nuvem depois

## Observações

- O banco é H2 em arquivo, então as tarefas continuam salvas enquanto o volume Docker existir.
- O console H2 fica em `http://localhost:8080/h2-console` apenas se você expuser essa rota via proxy. No projeto atual ele está disponível internamente no back.
- Para uso local sem Docker, o backend precisa de Maven instalado.
