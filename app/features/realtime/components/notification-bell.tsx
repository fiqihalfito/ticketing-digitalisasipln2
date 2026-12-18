import { Bell, CheckCheck } from "lucide-react";
import { Link, useFetcher } from "react-router";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyTitle } from "~/components/ui/empty";
import { Popover, PopoverContent, PopoverTrigger } from "~/components/ui/popover";
import { Separator } from "~/components/ui/separator";
import { formatRelativeTime } from "~/lib/format";
import { cn } from "~/lib/utils";

export interface NotificationItem {
  notificationId: string;
  title: string;
  message: string;
  linkUrl: string;
  isRead: boolean;
  createdAt: string | Date;
}

export function NotificationBell({
  notifications,
  unreadCount,
}: {
  notifications: NotificationItem[];
  unreadCount: number;
}) {
  const fetcher = useFetcher();

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            className="relative"
            aria-label="Notifikasi"
          />
        }
      >
        <Bell />
        {unreadCount > 0 ? (
          <Badge
            variant="destructive"
            className="absolute -top-1 -right-1 flex size-5 items-center justify-center rounded-full p-0 text-[10px]"
          >
            {unreadCount > 9 ? "9+" : unreadCount}
          </Badge>
        ) : null}
      </PopoverTrigger>

      <PopoverContent align="end" className="w-80 p-0 sm:w-96">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">Notifikasi</span>
            {unreadCount > 0 ? (
              <Badge variant="secondary">{unreadCount} baru</Badge>
            ) : null}
          </div>
          {unreadCount > 0 ? (
            <fetcher.Form method="post" action="/api/notifications">
              <input type="hidden" name="intent" value="mark_all_read" />
              <Button type="submit" variant="ghost" size="xs">
                <CheckCheck data-icon="inline-start" />
                Tandai semua dibaca
              </Button>
            </fetcher.Form>
          ) : null}
        </div>

        <Separator />

        <div className="flex max-h-80 flex-col overflow-y-auto">
          {notifications.length === 0 ? (
            <div className="p-4">
              <Empty>
                <EmptyHeader>
                  <EmptyTitle>Tidak ada notifikasi</EmptyTitle>
                  <EmptyDescription>
                    Pembaruan tiket dan pesan masuk akan muncul di sini.
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </div>
          ) : (
            notifications.map((item) => (
              <div
                key={item.notificationId}
                className={cn(
                  "flex items-start justify-between gap-2 border-b border-border px-4 py-3 text-xs last:border-b-0 hover:bg-muted/50",
                  !item.isRead && "bg-primary/5"
                )}
              >
                <Link
                  to={item.linkUrl}
                  onClick={() => {
                    if (!item.isRead) {
                      fetcher.submit(
                        { intent: "mark_read", notificationId: item.notificationId },
                        { method: "post", action: "/api/notifications" }
                      );
                    }
                  }}
                  className="flex min-w-0 flex-1 flex-col gap-1"
                >
                  <div className="flex items-center gap-1.5">
                    {!item.isRead ? (
                      <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                    ) : null}
                    <span className="truncate font-medium text-foreground">
                      {item.title}
                    </span>
                  </div>
                  <p className="line-clamp-2 text-muted-foreground">
                    {item.message}
                  </p>
                  <span className="text-[11px] text-muted-foreground">
                    {formatRelativeTime(item.createdAt)}
                  </span>
                </Link>
              </div>
            ))
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
