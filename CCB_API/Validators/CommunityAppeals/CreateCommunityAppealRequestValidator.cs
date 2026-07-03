using CCB_API.Constants;
using CCB_API.DTOs.CommunityAppeals;
using CCB_API.Helpers;
using FluentValidation;

namespace CCB_API.Validators.CommunityAppeals;

public class CreateCommunityAppealRequestValidator : AbstractValidator<CreateCommunityAppealRequest>
{
    private static readonly string[] AllowedTypes =
    [
        CommunityAppealType.Charity,
        CommunityAppealType.CommunityActivity,
        CommunityAppealType.GeneralNotice
    ];

    public CreateCommunityAppealRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().WithMessageKey(ValidationMessageKeys.TitleRequired).MaximumLength(500);
        RuleFor(x => x.Content).NotEmpty().WithMessageKey(ValidationMessageKeys.ContentRequired);
        RuleFor(x => x.AppealType)
            .Must(t => AllowedTypes.Contains(t))
            .WithMessageKey(ValidationMessageKeys.CommunityAppealTypeInvalid);
        RuleFor(x => x.OrganizationName).MaximumLength(300);
        RuleFor(x => x.BankName).MaximumLength(200);
        RuleFor(x => x.BankAccount).MaximumLength(50);
        RuleFor(x => x.TransferNote).MaximumLength(500);
        RuleFor(x => x.ContactPhone).MaximumLength(30);
        RuleFor(x => x.ContactEmail).MaximumLength(200).EmailAddress().When(x => !string.IsNullOrWhiteSpace(x.ContactEmail));
    }
}
