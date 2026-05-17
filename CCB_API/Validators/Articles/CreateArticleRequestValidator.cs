using CCB_API.DTOs.Articles;
using FluentValidation;

namespace CCB_API.Validators.Articles;

public class CreateArticleRequestValidator : AbstractValidator<CreateArticleRequest>
{
    public CreateArticleRequestValidator()
    {
        RuleFor(x => x.Title).NotEmpty().WithMessage("Tiêu đề không được để trống.").MaximumLength(500);
        RuleFor(x => x.Content).NotEmpty().WithMessage("Nội dung không được để trống.");
    }
}
