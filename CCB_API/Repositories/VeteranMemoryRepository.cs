using CCB_API.Data;
using CCB_API.Models;
using CCB_API.Repositories.Interfaces;
using Microsoft.EntityFrameworkCore;

namespace CCB_API.Repositories;

public class VeteranMemoryRepository : GenericRepository<VeteranMemoryAlbum>, IVeteranMemoryRepository
{
    public VeteranMemoryRepository(AppDbContext context) : base(context) { }

    public async Task<List<VeteranMemoryAlbum>> GetByVeteranIdAsync(Guid veteranId)
    {
        return await _dbSet
            .Include(a => a.Photos.OrderBy(p => p.SortOrder).ThenBy(p => p.CreatedAt))
                .ThenInclude(p => p.MediaFile)
            .Where(a => a.VeteranId == veteranId)
            .OrderBy(a => a.SortOrder)
            .ThenBy(a => a.CreatedAt)
            .ToListAsync();
    }

    public async Task<VeteranMemoryAlbum?> GetAlbumWithPhotosAsync(Guid albumId)
    {
        return await _dbSet
            .Include(a => a.Photos.OrderBy(p => p.SortOrder).ThenBy(p => p.CreatedAt))
                .ThenInclude(p => p.MediaFile)
            .FirstOrDefaultAsync(a => a.Id == albumId);
    }

    public async Task<VeteranMemoryPhoto?> GetPhotoByIdAsync(Guid photoId)
    {
        return await _context.VeteranMemoryPhotos
            .Include(p => p.Album)
            .Include(p => p.MediaFile)
            .FirstOrDefaultAsync(p => p.Id == photoId);
    }

    public async Task CreatePhotoAsync(VeteranMemoryPhoto photo)
    {
        _context.VeteranMemoryPhotos.Add(photo);
        await _context.SaveChangesAsync();
    }

    public async Task UpdatePhotoAsync(VeteranMemoryPhoto photo)
    {
        _context.VeteranMemoryPhotos.Update(photo);
        await _context.SaveChangesAsync();
    }

    public async Task DeletePhotoAsync(Guid photoId)
    {
        var photo = await _context.VeteranMemoryPhotos.FindAsync(photoId);
        if (photo != null)
        {
            _context.VeteranMemoryPhotos.Remove(photo);
            await _context.SaveChangesAsync();
        }
    }
}
