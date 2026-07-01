using CCB_API.Constants;
using CCB_API.DTOs.VeteranMemories;
using CCB_API.Helpers;
using FluentValidation;

namespace CCB_API.Validators.VeteranMemories;

public class CreateVeteranMemoryAlbumRequestValidator : AbstractValidator<CreateVeteranMemoryAlbumRequest>
{
    public CreateVeteranMemoryAlbumRequestValidator()
    {
        RuleFor(x => x.VeteranId).NotEmpty().WithMessageKey(ValidationMessageKeys.VeteranIdRequired);
        RuleFor(x => x.Title).NotEmpty().WithMessageKey(ValidationMessageKeys.TitleRequired);
    }
}

public class CreateVeteranMemoryPhotoRequestValidator : AbstractValidator<CreateVeteranMemoryPhotoRequest>
{
    public CreateVeteranMemoryPhotoRequestValidator()
    {
        RuleFor(x => x.AlbumId).NotEmpty().WithMessageKey(ValidationMessageKeys.Required);
        RuleFor(x => x.MediaFileId).NotEmpty().WithMessageKey(ValidationMessageKeys.Required);
    }
}
