using CCB_API.Helpers;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.SignalR;

namespace CCB_API.Hubs;

[Authorize]
public class NotificationHub : Hub
{
    public override Task OnConnectedAsync()
    {
        var userId = JwtHelper.GetUserIdFromClaims(Context.User!);
        if (userId != Guid.Empty)
            return Groups.AddToGroupAsync(Context.ConnectionId, userId.ToString());
        return base.OnConnectedAsync();
    }

    public override Task OnDisconnectedAsync(Exception? exception)
    {
        var userId = JwtHelper.GetUserIdFromClaims(Context.User!);
        if (userId != Guid.Empty)
            return Groups.RemoveFromGroupAsync(Context.ConnectionId, userId.ToString());
        return base.OnDisconnectedAsync(exception);
    }
}
