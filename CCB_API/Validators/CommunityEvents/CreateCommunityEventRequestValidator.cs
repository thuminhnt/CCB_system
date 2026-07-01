using CCB_API.Constants;
using CCB_API.DTOs.CommunityEvents;
using CCB_API.Helpers;
using FluentValidation;

namespace CCB_API.Validators.CommunityEvents;

public class CreateCommunityEventRequestValidator : AbstractValidator<CreateCommunityEventRequest>
{
    public CreateCommunityEventRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().WithMessageKey(ValidationMessageKeys.TitleRequired).MaximumLength(300);
        RuleFor(x => x.EventType).NotEmpty().WithMessageKey(ValidationMessageKeys.Required)
            .Must(t => new[] { "meeting", "commemoration", "conference", "social" }.Contains(t))
            .WithMessageKey(ValidationMessageKeys.EventTypeInvalid);
        RuleFor(x => x.EventDate).GreaterThan(DateTime.UtcNow)
            .WithMessageKey(ValidationMessageKeys.EventDateFuture);
        RuleFor(x => x.MaxParticipants).GreaterThan(0).When(x => x.MaxParticipants.HasValue);
        RuleFor(x => x.RegistrationAudience)
            .Must(a => CommunityEventRegistrationAudience.All.Contains(a))
            .When(x => !string.IsNullOrWhiteSpace(x.RegistrationAudience))
            .WithMessageKey(ValidationMessageKeys.EventRegistrationAudienceInvalid);
    }
}
