# HelloWorld

Run on the Docker VM:

    docker compose up -d --build

Then open http://<vm-ip>:8098 for the to-do page  (health check at /health)

Stop: docker compose down

## Todo API

From Microsoft's [controller-based web API tutorial](https://learn.microsoft.com/aspnet/core/tutorials/first-web-api).
Data is in memory, so it is lost when the container restarts.

| Method | Path | Success |
|-|-|-|
| GET | /api/todoitems | 200 |
| GET | /api/todoitems/{id} | 200 |
| POST | /api/todoitems | 201 |
| PUT | /api/todoitems/{id} | 204 |
| DELETE | /api/todoitems/{id} | 204 |

Sample curl requests are in the Dotnet App section of [docker/README.md](../README.md#dotnet-app).

The web page is in `wwwroot/`, from the [JavaScript tutorial](https://learn.microsoft.com/aspnet/core/tutorials/web-api-javascript).
