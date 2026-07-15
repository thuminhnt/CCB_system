# CCB_API — multi-stage image for Railway
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY CCB_API.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /app/publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS final
WORKDIR /app
COPY --from=build /app/publish .
ENV ASPNETCORE_ENVIRONMENT=Production
# Railway injects PORT — bind all interfaces at runtime
EXPOSE 8080
CMD ["sh", "-c", "dotnet CCB_API.dll --urls http://0.0.0.0:${PORT:-8080}"]
