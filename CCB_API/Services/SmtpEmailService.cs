using System.Net;
using System.Net.Mail;
using CCB_API.Services.Interfaces;

namespace CCB_API.Services;

public class SmtpEmailService : IEmailService
{
    private readonly IConfiguration _config;
    private readonly ILogger<SmtpEmailService> _logger;

    public SmtpEmailService(IConfiguration config, ILogger<SmtpEmailService> logger)
    {
        _config = config;
        _logger = logger;
    }

    public async Task SendPasswordResetEmailAsync(
        string toEmail,
        string resetLink,
        CancellationToken cancellationToken = default)
    {
        var host = _config["Smtp:Host"];
        var fromEmail = _config["Smtp:FromEmail"];
        var password = _config["Smtp:Password"];

        if (string.IsNullOrWhiteSpace(host) ||
            string.IsNullOrWhiteSpace(fromEmail) ||
            string.IsNullOrWhiteSpace(password))
        {
            _logger.LogWarning("SMTP is not configured; skipping password reset email to {Email}.", toEmail);
            return;
        }

        var port = int.Parse(_config["Smtp:Port"] ?? "587");
        var enableSsl = bool.Parse(_config["Smtp:EnableSsl"] ?? "true");
        var fromName = _config["Smtp:FromName"] ?? "CCB System";

        using var client = new SmtpClient(host, port)
        {
            EnableSsl = enableSsl,
            Credentials = new NetworkCredential(fromEmail, password)
        };

        using var message = new MailMessage
        {
            From = new MailAddress(fromEmail, fromName),
            Subject = "Đặt lại mật khẩu — CCB System",
            Body =
                $"Bạn đã yêu cầu đặt lại mật khẩu.\n\n" +
                $"Nhấn vào liên kết sau (có hiệu lực 1 giờ):\n{resetLink}\n\n" +
                $"Nếu bạn không yêu cầu, hãy bỏ qua email này.",
            IsBodyHtml = false
        };
        message.To.Add(toEmail);

        await client.SendMailAsync(message, cancellationToken);
        _logger.LogInformation("Password reset email sent to {Email}.", toEmail);
    }
}
