using System.Text;
using CCB_API.Data;
using CCB_API.Filters;
using CCB_API.Hubs;
using CCB_API.Mappings;
using CCB_API.Middleware;
using CCB_API.Models;
using CCB_API.Repositories;
using CCB_API.Repositories.Interfaces;
using CCB_API.Services;
using CCB_API.Services.Interfaces;
using FluentValidation;
using FluentValidation.AspNetCore;
using CCB_API.Helpers;
using CCB_API.Options;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
var builder = WebApplication.CreateBuilder(args);

builder.Configuration.AddJsonFile(
    $"appsettings.{builder.Environment.EnvironmentName}.local.json",
    optional: true,
    reloadOnChange: true);

// ============================================================
// SERVICES
// ============================================================

// DbContext — Railway/Production: set ConnectionStrings__DefaultConnection
var defaultConnection = builder.Configuration.GetConnectionString("DefaultConnection");
if (string.IsNullOrWhiteSpace(defaultConnection))
{
    throw new InvalidOperationException(
        "Missing ConnectionStrings:DefaultConnection. " +
        "Set Railway variable ConnectionStrings__DefaultConnection to your Supabase Postgres string.");
}

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseNpgsql(defaultConnection));

// Authentication - JWT
builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(builder.Configuration["Jwt:Key"]!))
    };
    options.Events = new JwtBearerEvents
    {
        OnMessageReceived = context =>
        {
            var accessToken = context.Request.Query["access_token"];
            var path = context.HttpContext.Request.Path;
            if (!string.IsNullOrEmpty(accessToken) && path.StartsWithSegments("/hubs"))
                context.Token = accessToken;
            return Task.CompletedTask;
        }
    };
});

builder.Services.AddAuthorization();
builder.Services.AddMemoryCache();
builder.Services.AddSignalR();

builder.Services.Configure<AssistantOptions>(
    builder.Configuration.GetSection(AssistantOptions.SectionName));
builder.Services.AddHttpClient<ILlmChatService, OpenAiCompatibleChatService>((sp, client) =>
{
    var options = sp.GetRequiredService<Microsoft.Extensions.Options.IOptions<AssistantOptions>>().Value;
    var baseUrl = string.IsNullOrWhiteSpace(options.BaseUrl)
        ? "https://generativelanguage.googleapis.com/v1beta/openai"
        : options.BaseUrl.TrimEnd('/');
    client.BaseAddress = new Uri(baseUrl + "/");
    client.Timeout = TimeSpan.FromSeconds(90);
});

// FluentValidation
builder.Services.AddFluentValidationAutoValidation();
builder.Services.AddValidatorsFromAssemblyContaining<Program>();

// AutoMapper
builder.Services.AddAutoMapper(typeof(MappingProfile));

// API validation response (messageKey format)
builder.Services.Configure<ApiBehaviorOptions>(options =>
{
    options.InvalidModelStateResponseFactory = InvalidModelStateResponseFactory.Create;
});

// Controllers
builder.Services.AddControllers(options =>
    {
        options.Filters.Add<ApiResponseEnrichmentFilter>();
    })
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.ReferenceHandler = System.Text.Json.Serialization.ReferenceHandler.IgnoreCycles;
        options.JsonSerializerOptions.DefaultIgnoreCondition = System.Text.Json.Serialization.JsonIgnoreCondition.WhenWritingNull;
    });

// Swagger
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// CORS
var corsOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>();
if (corsOrigins is null or { Length: 0 })
{
    var frontendBaseUrl = builder.Configuration["App:FrontendBaseUrl"];
    corsOrigins = string.IsNullOrWhiteSpace(frontendBaseUrl)
        ? new[] { "http://localhost:5173", "http://localhost:3000" }
        : new[] { frontendBaseUrl.TrimEnd('/') };
}

builder.Services.AddCors(options =>
    options.AddPolicy("AllowFrontend", policy =>
        policy.WithOrigins(corsOrigins)
              .AllowAnyMethod()
              .AllowAnyHeader()
              .AllowCredentials()));

// ============================================================
// REPOSITORIES
// ============================================================
builder.Services.AddScoped(typeof(IGenericRepository<>), typeof(GenericRepository<>));
builder.Services.AddScoped<IUserRepository, UserRepository>();
builder.Services.AddScoped<IVeteranRepository, VeteranRepository>();
builder.Services.AddScoped<IServiceHistoryRepository, ServiceHistoryRepository>();
builder.Services.AddScoped<IMilitaryUnitRepository, MilitaryUnitRepository>();
builder.Services.AddScoped<IRegionRepository, RegionRepository>();
builder.Services.AddScoped<ICommunityEventRepository, CommunityEventRepository>();
builder.Services.AddScoped<ICommunityAppealRepository, CommunityAppealRepository>();
builder.Services.AddScoped<IEventRegistrationRepository, EventRegistrationRepository>();
builder.Services.AddScoped<IVeteranConnectionRepository, VeteranConnectionRepository>();
builder.Services.AddScoped<IHistoricalEventRepository, HistoricalEventRepository>();
builder.Services.AddScoped<IHistoricalFigureRepository, HistoricalFigureRepository>();
builder.Services.AddScoped<IArticleRepository, ArticleRepository>();
builder.Services.AddScoped<ITagRepository, TagRepository>();
builder.Services.AddScoped<IMediaRepository, MediaRepository>();
builder.Services.AddScoped<IAuditLogRepository, AuditLogRepository>();
builder.Services.AddScoped<IVeteranMemoryRepository, VeteranMemoryRepository>();

// ============================================================
// SERVICES
// ============================================================
builder.Services.AddScoped<IEmailService, SmtpEmailService>();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<IUserService, UserService>();
builder.Services.AddScoped<IVeteranImportService, VeteranImportService>();
builder.Services.AddSingleton<VeteranExcelService>();
builder.Services.AddScoped<IVeteranService, VeteranService>();
builder.Services.AddScoped<IVeteranConnectionService, VeteranConnectionService>();
builder.Services.AddScoped<IServiceHistoryService, ServiceHistoryService>();
builder.Services.AddScoped<ICommunityEventService, CommunityEventService>();
builder.Services.AddScoped<ICommunityAppealService, CommunityAppealService>();
builder.Services.AddScoped<IHistoricalEventService, HistoricalEventService>();
builder.Services.AddScoped<IArticleService, ArticleService>();
builder.Services.AddScoped<ICommunityPostService, CommunityPostService>();
builder.Services.AddScoped<ITagService, TagService>();
builder.Services.AddScoped<IMediaService, MediaService>();
builder.Services.AddScoped<INotificationService, NotificationService>();
builder.Services.AddScoped<IAuditLogService, AuditLogService>();
builder.Services.AddScoped<IDashboardService, DashboardService>();
builder.Services.AddScoped<ISearchService, SearchService>();
builder.Services.AddScoped<IAssistantService, AssistantService>();
builder.Services.AddScoped<IVeteranMemoryService, VeteranMemoryService>();
builder.Services.AddScoped<IMetaPageService, MetaPageService>();
builder.Services.AddHostedService<ScheduledPublishBackgroundService>();

// ============================================================
// PIPELINE
// ============================================================
var app = builder.Build();

if (app.Environment.IsDevelopment() &&
    Environment.GetEnvironmentVariable("RESET_SEED_PASSWORDS") == "true")
{
    using var scope = app.Services.CreateScope();
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    const string seedPasswordHash = "$2a$12$Tm3k2iPaKIH796Il0k0wE.iRr.Vso2nMvG2rvj56tuChHhSHTmagy";
    foreach (var email in new[] { "admin@ccb.vn", "veteran@ccb.vn", "user@ccb.vn" })
    {
        var user = await db.Users.FirstOrDefaultAsync(u => u.Email == email);
        if (user != null)
            user.PasswordHash = seedPasswordHash;
    }
    await db.SaveChangesAsync();
}

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var env = scope.ServiceProvider.GetRequiredService<IWebHostEnvironment>();
    var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("DbSeeder");

    // Production (Railway): apply EF migrations first so the schema exists.
    if (!env.IsDevelopment())
    {
        await db.Database.MigrateAsync();
    }

    // Idempotent demo seeding. Always runs in Development; elsewhere only when
    // CCB_SEED_DEMO=true (see DbSeeder.ShouldSeedDemoData) so the real database
    // is never populated by accident. Never crash-loop production over an
    // optional seed step.
    try
    {
        await DbSeeder.SeedDemoDataAsync(db, env, logger);
        await DbSeeder.AlignPortalHistoricalEventsOnStartupAsync(db, env, logger);
        await DbSeeder.SeedSupplementalDemoDataAsync(db, env, logger);
        await DbSeeder.EnsureHomePortalDemoDataAsync(db, env, logger);
        await DbSeeder.EnsureRegistrationAudiencesFromSeedAsync(db, env, logger);
        await DbSeeder.EnsureDemoEnrichmentAsync(db, env, logger);
        await DbSeeder.EnsureSeedUserProfilesAsync(db, env, logger);
    }
    catch (Exception ex) when (!env.IsDevelopment())
    {
        logger.LogError(ex, "Demo seeding failed; continuing without demo data.");
    }
}

// Keep every veteran-role user's profile persisted so read endpoints stay
// side-effect free. Idempotent and safe in all environments.
using (var scope = app.Services.CreateScope())
{
    var veteranRepo = scope.ServiceProvider.GetRequiredService<IVeteranRepository>();
    await veteranRepo.BackfillMissingProfilesAsync();
}

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    var env = scope.ServiceProvider.GetRequiredService<IWebHostEnvironment>();
    var logger = scope.ServiceProvider.GetRequiredService<ILoggerFactory>().CreateLogger("DbSeeder");
    await DbSeeder.EnsureSeedLoginDisplayNamesAsync(db, env, logger);
}

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "Veteran System API v1");
    });
}

app.UseMiddleware<ExceptionMiddleware>();
app.UseMiddleware<AuditLogMiddleware>();

app.UseStaticFiles();
app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapHub<NotificationHub>("/hubs/notifications");

app.Run();
