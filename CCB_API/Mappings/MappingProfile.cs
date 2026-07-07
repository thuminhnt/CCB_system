using AutoMapper;
using CCB_API.DTOs.Articles;
using CCB_API.DTOs.CommunityAppeals;
using CCB_API.DTOs.CommunityEvents;
using CCB_API.DTOs.HistoricalEvents;
using CCB_API.DTOs.Media;
using CCB_API.DTOs.ServiceHistory;
using CCB_API.DTOs.Tags;
using CCB_API.DTOs.Users;
using CCB_API.DTOs.Veterans;
using CCB_API.Models;

namespace CCB_API.Mappings;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        // User
        CreateMap<User, UserDto>()
            .ForMember(d => d.Roles, opt => opt.MapFrom(s => s.UserRoles.Select(ur => ur.Role.Name).ToList()));

        // Veteran
        CreateMap<Veteran, VeteranDto>()
            .ForMember(d => d.FullName, opt => opt.MapFrom(s => s.User != null ? s.User.FullName : s.FullName))
            .ForMember(d => d.AvatarUrl, opt => opt.MapFrom(s => s.User != null ? s.User.AvatarUrl : null))
            .ForMember(d => d.Email, opt => opt.MapFrom(s => s.User != null ? s.User.Email : null));
        CreateMap<Veteran, VeteranSuggestionDto>()
            .ForMember(d => d.FullName, opt => opt.MapFrom(s => s.User != null ? s.User.FullName : s.FullName))
            .ForMember(d => d.AvatarUrl, opt => opt.MapFrom(s => s.User != null ? s.User.AvatarUrl : null))
            .ForMember(d => d.Email, opt => opt.MapFrom(s => s.User != null ? s.User.Email : null))
            .ForMember(d => d.MatchScore, opt => opt.Ignore())
            .ForMember(d => d.MatchedFields, opt => opt.Ignore());
        CreateMap<CreateVeteranRequest, Veteran>();
        CreateMap<Veteran, VeteranMapDto>()
            .ForMember(d => d.Regions, opt => opt.MapFrom(s =>
                s.ServiceHistories
                    .Where(sh => sh.Region != null)
                    .Select(sh => new VeteranRegionDto
                    {
                        RegionId = sh.Region!.Id,
                        RegionName = sh.Region.Name,
                        Coordinates = sh.Region.Coordinates
                    }).ToList()));

        // ServiceHistory
        CreateMap<ServiceHistory, ServiceHistoryDto>()
            .ForMember(d => d.UnitName, opt => opt.MapFrom(s => s.Unit != null ? s.Unit.Name : null))
            .ForMember(d => d.RegionName, opt => opt.MapFrom(s => s.Region != null ? s.Region.Name : null))
            .ForMember(d => d.PeriodName, opt => opt.MapFrom(s => s.Period != null ? s.Period.Name : null));
        CreateMap<CreateServiceHistoryRequest, ServiceHistory>();

        // CommunityEvent
        CreateMap<CommunityEvent, CommunityEventDto>()
            .ForMember(d => d.CreatorName, opt => opt.MapFrom(s => s.Creator.FullName))
            .ForMember(d => d.RegionName, opt => opt.MapFrom(s => s.Region != null ? s.Region.Name : null))
            .ForMember(d => d.CurrentParticipants, opt => opt.MapFrom(s => s.EventRegistrations.Count(er => er.Status != "cancelled")));
        CreateMap<CreateCommunityEventRequest, CommunityEvent>();

        // CommunityAppeal
        CreateMap<CommunityAppeal, CommunityAppealDto>()
            .ForMember(d => d.AuthorName, opt => opt.MapFrom(s => s.Author.FullName));
        CreateMap<CreateCommunityAppealRequest, CommunityAppeal>();

        // HistoricalEvent
        CreateMap<HistoricalEvent, HistoricalEventDto>()
            .ForMember(d => d.PeriodName, opt => opt.MapFrom(s => s.Period != null ? s.Period.Name : null))
            .ForMember(d => d.RegionName, opt => opt.MapFrom(s => s.Region != null ? s.Region.Name : null))
            .ForMember(d => d.Tags, opt => opt.MapFrom(s => s.HistoricalEventTags.Select(het => het.Tag.Name).ToList()));
        CreateMap<CreateHistoricalEventRequest, HistoricalEvent>();

        // HistoricalFigure
        CreateMap<HistoricalFigure, HistoricalFigureDto>()
            .ForMember(d => d.VeteranName, opt => opt.MapFrom(s => s.Veteran != null ? s.Veteran.FullName : null))
            .ForMember(d => d.EventTitle, opt => opt.MapFrom(s => s.HistoricalEvent != null ? s.HistoricalEvent.Title : null))
            .ForMember(d => d.EventSlug, opt => opt.MapFrom(s => s.HistoricalEvent != null ? s.HistoricalEvent.Slug : null));
        CreateMap<CreateHistoricalFigureRequest, HistoricalFigure>();

        // Article
        CreateMap<Article, ArticleDto>()
            .ForMember(d => d.AuthorName, opt => opt.MapFrom(s => s.Author.FullName))
            .ForMember(d => d.HistoricalEventTitle, opt => opt.MapFrom(s => s.HistoricalEvent != null ? s.HistoricalEvent.Title : null))
            .ForMember(d => d.HistoricalEventSlug, opt => opt.MapFrom(s => s.HistoricalEvent != null ? s.HistoricalEvent.Slug : null))
            .ForMember(d => d.CommunityEventTitle, opt => opt.MapFrom(s => s.CommunityEvent != null ? s.CommunityEvent.Title : null))
            .ForMember(d => d.Tags, opt => opt.MapFrom(s => s.ArticleTags.Select(at => at.Tag.Name).ToList()));
        CreateMap<CreateArticleRequest, Article>();

        // Tag
        CreateMap<Tag, TagDto>();
        CreateMap<CreateTagRequest, Tag>();

        // MediaFile
        CreateMap<MediaFile, MediaFileDto>()
            .ForMember(d => d.UploaderName, opt => opt.MapFrom(s => s.Uploader.FullName));
    }
}
