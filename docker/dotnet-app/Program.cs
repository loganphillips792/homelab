using Microsoft.EntityFrameworkCore;
using TodoApi.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddOpenApi();
builder.Services.AddDbContext<TodoContext>(opt =>
    opt.UseInMemoryDatabase("TodoList"));

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Serves wwwroot/index.html at "/". Don't map an endpoint to "/": it would win over the page.
app.UseDefaultFiles();
app.UseStaticFiles();

// The tutorial's UseHttpsRedirection() is left out: the container only serves HTTP.

app.UseAuthorization();

app.MapGet("/health", () => Results.Ok(new { status = "ok", time = DateTime.UtcNow }));
app.MapControllers();

app.Run();
