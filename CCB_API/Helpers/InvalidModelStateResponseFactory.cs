using CCB_API.Constants;
using CCB_API.DTOs.Common;
using Microsoft.AspNetCore.Mvc;

namespace CCB_API.Helpers;

public static class InvalidModelStateResponseFactory
{
    public static IActionResult Create(ActionContext context)
    {
        var fieldErrors = new List<ValidationFieldError>();
        var legacyMessages = new List<string>();

        foreach (var entry in context.ModelState.Where(x => x.Value?.Errors.Count > 0))
        {
            var field = string.IsNullOrEmpty(entry.Key) ? "request" : entry.Key;

            foreach (var modelError in entry.Value!.Errors)
            {
                var messageKey = ResolveMessageKey(modelError.ErrorMessage);
                var message = ValidationMessageFallbacks.Get(messageKey);

                fieldErrors.Add(new ValidationFieldError
                {
                    Field = field,
                    Code = ErrorCodes.ValidationFailed,
                    MessageKey = messageKey,
                    Message = message
                });
                legacyMessages.Add(message);
            }
        }

        var response = ApiResponse<object>.Fail(ApiErrors.ValidationFailed(), legacyMessages, fieldErrors);
        response.TraceId = context.HttpContext.TraceIdentifier;

        return new BadRequestObjectResult(response);
    }

    private static string ResolveMessageKey(string? errorMessage)
    {
        if (string.IsNullOrWhiteSpace(errorMessage))
            return ValidationMessageKeys.Required;

        return errorMessage.Contains('.') && !errorMessage.Contains(' ')
            ? errorMessage
            : ValidationMessageKeys.Required;
    }
}
