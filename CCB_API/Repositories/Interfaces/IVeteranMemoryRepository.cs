using CCB_API.Models;

namespace CCB_API.Repositories.Interfaces;

public interface IVeteranMemoryRepository : IGenericRepository<VeteranMemoryAlbum>
{
    Task<List<VeteranMemoryAlbum>> GetByVeteranIdAsync(Guid veteranId);
    Task<VeteranMemoryAlbum?> GetAlbumWithPhotosAsync(Guid albumId);
    Task<VeteranMemoryPhoto?> GetPhotoByIdAsync(Guid photoId);
    Task CreatePhotoAsync(VeteranMemoryPhoto photo);
    Task UpdatePhotoAsync(VeteranMemoryPhoto photo);
    Task DeletePhotoAsync(Guid photoId);
}
