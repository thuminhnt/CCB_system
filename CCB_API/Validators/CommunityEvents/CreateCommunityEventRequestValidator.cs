using CCB_API.DTOs.CommunityEvents;
using FluentValidation;

namespace CCB_API.Validators.CommunityEvents;

public class CreateCommunityEventRequestValidator : AbstractValidator<CreateCommunityEventRequest>
{
    public CreateCommunityEventRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().WithMessage("Tiêu đề không được để trống.").MaximumLength(300);
        RuleFor(x => x.EventType).NotEmpty()
            .Must(t => new[] { "meeting", "commemoration", "conference", "social" }.Contains(t))
            .WithMessage("Loại sự kiện phải là meeting, commemoration, conference hoặc social.");
        RuleFor(x => x.EventDate).GreaterThan(DateTime.UtcNow).WithMessage("Ngày sự kiện phải trong tương lai.");
        RuleFor(x => x.MaxParticipants).GreaterThan(0).When(x => x.MaxParticipants.HasValue);
    }
}
