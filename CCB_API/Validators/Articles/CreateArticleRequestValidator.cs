using CCB_API.Constants;
using CCB_API.DTOs.Articles;
using CCB_API.Helpers;
using FluentValidation;

namespace CCB_API.Validators.Articles;

public class CreateArticleRequestValidator : AbstractValidator<CreateArticleRequest>
{
    public CreateArticleRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().WithMessageKey(ValidationMessageKeys.TitleRequired).MaximumLength(500);
        RuleFor(x => x.Content).NotEmpty().WithMessageKey(ValidationMessageKeys.ContentRequired);
    }
}
