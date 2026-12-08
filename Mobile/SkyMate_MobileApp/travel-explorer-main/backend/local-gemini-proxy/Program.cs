using System.Net.Http.Json;
using System.Text.Json;

const string model = "gemini-flash-latest";

if (string.IsNullOrWhiteSpace(Environment.GetEnvironmentVariable("GEMINI_API_KEY")) &&
    !Console.IsInputRedirected)
{
    var enteredKey = ReadSecret("Enter a newly rotated Gemini API key: ");
    if (!string.IsNullOrWhiteSpace(enteredKey))
    {
        Environment.SetEnvironmentVariable("GEMINI_API_KEY", enteredKey);
    }
}

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls("http://127.0.0.1:5080");
builder.Services.AddHttpClient("Gemini", client =>
{
    client.Timeout = TimeSpan.FromSeconds(60);
});

var app = builder.Build();

app.MapGet("/health", () => Results.Ok(new
{
    status = "ok",
    geminiConfigured = !string.IsNullOrWhiteSpace(
        Environment.GetEnvironmentVariable("GEMINI_API_KEY")),
    model
}));

app.MapPost("/api/chat", async (
    ChatRequest request,
    IHttpClientFactory clients,
    CancellationToken cancellationToken) =>
{
    var apiKey = Environment.GetEnvironmentVariable("GEMINI_API_KEY");
    if (string.IsNullOrWhiteSpace(apiKey))
    {
        return Results.Json(
            new { error = "GEMINI_API_KEY is not set in the local process." },
            statusCode: StatusCodes.Status503ServiceUnavailable);
    }

    var message = request.Message?.Trim();
    if (string.IsNullOrWhiteSpace(message))
    {
        return Results.BadRequest(new { error = "Message is required." });
    }
    if (message.Length > 6000)
    {
        return Results.Json(
            new { error = "Message must be 6000 characters or fewer." },
            statusCode: StatusCodes.Status413PayloadTooLarge);
    }

    using var upstreamRequest = new HttpRequestMessage(
        HttpMethod.Post,
        $"https://generativelanguage.googleapis.com/v1beta/models/{Uri.EscapeDataString(model)}:generateContent");
    upstreamRequest.Headers.Add("x-goog-api-key", apiKey);
    upstreamRequest.Content = JsonContent.Create(new
    {
        contents = new[]
        {
            new
            {
                parts = new[]
                {
                    new { text = message }
                }
            }
        }
    });

    try
    {
        using var upstreamResponse = await clients
            .CreateClient("Gemini")
            .SendAsync(upstreamRequest, cancellationToken);
        var responseBody = await upstreamResponse.Content
            .ReadAsStringAsync(cancellationToken);

        if (!upstreamResponse.IsSuccessStatusCode)
        {
            return Results.Json(
                new
                {
                    error = $"Gemini returned HTTP {(int)upstreamResponse.StatusCode}: " +
                        ReadProviderError(responseBody)
                },
                statusCode: StatusCodes.Status502BadGateway);
        }

        using var document = JsonDocument.Parse(responseBody);
        var reply = ReadReply(document.RootElement);
        if (string.IsNullOrWhiteSpace(reply))
        {
            return Results.Json(
                new { error = "Gemini returned no text for this message." },
                statusCode: StatusCodes.Status502BadGateway);
        }

        return Results.Ok(new { reply });
    }
    catch (OperationCanceledException) when (!cancellationToken.IsCancellationRequested)
    {
        return Results.Json(
            new { error = "Gemini request timed out." },
            statusCode: StatusCodes.Status504GatewayTimeout);
    }
    catch (HttpRequestException)
    {
        return Results.Json(
            new { error = "Could not reach the Gemini API from this computer." },
            statusCode: StatusCodes.Status502BadGateway);
    }
    catch (JsonException)
    {
        return Results.Json(
            new { error = "Gemini returned an invalid response." },
            statusCode: StatusCodes.Status502BadGateway);
    }
});

app.Run();

static string ReadSecret(string prompt)
{
    Console.Write(prompt);
    var secret = new System.Text.StringBuilder();
    while (true)
    {
        var key = Console.ReadKey(intercept: true);
        if (key.Key == ConsoleKey.Enter)
        {
            Console.WriteLine();
            break;
        }
        if (key.Key == ConsoleKey.Backspace)
        {
            if (secret.Length > 0)
            {
                secret.Length--;
                Console.Write("\b \b");
            }
            continue;
        }
        if (!char.IsControl(key.KeyChar))
        {
            secret.Append(key.KeyChar);
            Console.Write('*');
        }
    }
    return secret.ToString();
}

static string? ReadReply(JsonElement root)
{
    if (!root.TryGetProperty("candidates", out var candidates) ||
        candidates.ValueKind != JsonValueKind.Array ||
        candidates.GetArrayLength() == 0)
    {
        return null;
    }

    var candidate = candidates[0];
    if (candidate.ValueKind != JsonValueKind.Object ||
        !candidate.TryGetProperty("content", out var content) ||
        content.ValueKind != JsonValueKind.Object ||
        !content.TryGetProperty("parts", out var parts) ||
        parts.ValueKind != JsonValueKind.Array)
    {
        return null;
    }

    var text = new List<string>();
    foreach (var part in parts.EnumerateArray())
    {
        if (part.ValueKind == JsonValueKind.Object &&
            part.TryGetProperty("text", out var value) &&
            value.ValueKind == JsonValueKind.String)
        {
            var partText = value.GetString();
            if (!string.IsNullOrEmpty(partText))
            {
                text.Add(partText);
            }
        }
    }

    return string.Concat(text);
}

static string ReadProviderError(string body)
{
    try
    {
        using var document = JsonDocument.Parse(body);
        if (document.RootElement.ValueKind == JsonValueKind.Object &&
            document.RootElement.TryGetProperty("error", out var error) &&
            error.ValueKind == JsonValueKind.Object &&
            error.TryGetProperty("message", out var message))
        {
            return message.GetString() ?? "Request rejected.";
        }
    }
    catch (JsonException)
    {
        return "Request rejected.";
    }

    return "Request rejected.";
}

record ChatRequest(string? Message);
