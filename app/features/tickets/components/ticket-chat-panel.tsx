import * as React from "react";
import {
  Download,
  FileText,
  Lock,
  MessageSquare,
  Paperclip,
  Send,
  X,
} from "lucide-react";
import { useFetcher } from "react-router";
import { TiptapEditor } from "~/components/rich-text/tiptap-editor";
import { TiptapRenderer } from "~/components/rich-text/tiptap-renderer";
import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "~/components/ui/attachment";
import { Avatar, AvatarFallback } from "~/components/ui/avatar";
import { Badge } from "~/components/ui/badge";
import { Bubble, BubbleContent } from "~/components/ui/bubble";
import { Button } from "~/components/ui/button";
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "~/components/ui/empty";
import { Field, FieldError, FieldGroup, FieldLabel } from "~/components/ui/field";
import { Marker, MarkerContent, MarkerIcon } from "~/components/ui/marker";
import {
  Message,
  MessageAvatar,
  MessageContent,
  MessageFooter,
  MessageHeader,
} from "~/components/ui/message";
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "~/components/ui/message-scroller";
import { Spinner } from "~/components/ui/spinner";
import { Switch } from "~/components/ui/switch";
import { formatDateTime, formatFileSize, getInitials } from "~/lib/format";

export interface ChatAttachmentItem {
  ticketChatAttachmentId: string;
  title: string;
  mimeType: string;
  fileSize: number;
}

export interface ChatMessageItem {
  ticketChatId: string;
  senderUserId: string;
  senderName: string;
  senderEmail: string;
  bodyChat: unknown;
  isInternal: boolean;
  createdAt: string | Date;
  attachments: ChatAttachmentItem[];
}

interface TicketChatPanelProps {
  currentUserId: string;
  chats: ChatMessageItem[];
  canPostPublicChat: boolean;
  canWriteInternalNote: boolean;
}

export function AttachmentList({
  attachments,
}: {
  attachments: ChatAttachmentItem[];
}) {
  if (attachments.length === 0) {
    return null;
  }

  return (
    <AttachmentGroup>
      {attachments.map((att) => {
        const href = `/api/attachments/${att.ticketChatAttachmentId}`;
        const isImage = att.mimeType.startsWith("image/");
        return (
          <Attachment key={att.ticketChatAttachmentId} state="done" size="sm">
            <AttachmentMedia variant={isImage ? "image" : "icon"}>
              {isImage ? (
                <img src={href} alt={att.title} />
              ) : (
                <FileText />
              )}
            </AttachmentMedia>
            <AttachmentContent>
              <AttachmentTitle>{att.title}</AttachmentTitle>
              <AttachmentDescription>
                {formatFileSize(att.fileSize)}
              </AttachmentDescription>
            </AttachmentContent>
            <AttachmentActions>
              <AttachmentAction
                render={
                  <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    download={att.title}
                  />
                }
                nativeButton={false}
                aria-label={`Unduh ${att.title}`}
              >
                <Download />
              </AttachmentAction>
            </AttachmentActions>
          </Attachment>
        );
      })}
    </AttachmentGroup>
  );
}

export function TicketChatPanel({
  currentUserId,
  chats,
  canPostPublicChat,
  canWriteInternalNote,
}: TicketChatPanelProps) {
  const fetcher = useFetcher<{ ok?: boolean; error?: string }>();
  const [isInternal, setIsInternal] = React.useState(false);
  const [resetCounter, setResetCounter] = React.useState(0);
  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([]);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const isSubmitting = fetcher.state !== "idle";
  const wasSubmittingRef = React.useRef(false);

  React.useEffect(() => {
    if (fetcher.state === "submitting") {
      wasSubmittingRef.current = true;
    } else if (wasSubmittingRef.current && fetcher.state === "idle") {
      wasSubmittingRef.current = false;
      if (fetcher.data?.ok) {
        setResetCounter((c) => c + 1);
        setSelectedFiles([]);
        if (fileInputRef.current) {
          fileInputRef.current.value = "";
        }
      }
    }
  }, [fetcher.state, fetcher.data]);

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const list = Array.from(event.target.files ?? []);
    setSelectedFiles(list);
  }

  function clearFiles() {
    setSelectedFiles([]);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  const canSendAny = canPostPublicChat || canWriteInternalNote;

  return (
    <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <MessageSquare className="size-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">Diskusi & Catatan Tiket</h3>
        </div>
        <Badge variant="outline">{chats.length} pesan</Badge>
      </div>

      {chats.length === 0 ? (
        <Empty>
          <EmptyHeader>
            <EmptyMedia variant="icon">
              <MessageSquare />
            </EmptyMedia>
            <EmptyTitle>Belum ada percakapan</EmptyTitle>
            <EmptyDescription>
              Kirim balasan atau lampiran untuk berkoordinasi mengenai tiket ini.
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      ) : (
        <div className="h-96 min-h-72 rounded-lg border border-border bg-background/60 p-3">
          <MessageScrollerProvider autoScroll defaultScrollPosition="end">
            <MessageScroller>
              <MessageScrollerViewport>
                <MessageScrollerContent className="gap-4">
                  {chats.map((msg) => {
                    const isMe = msg.senderUserId === currentUserId;
                    return (
                      <MessageScrollerItem
                        key={msg.ticketChatId}
                        messageId={msg.ticketChatId}
                        scrollAnchor={isMe}
                      >
                        <Message align={isMe ? "end" : "start"}>
                          <MessageAvatar>
                            <Avatar className="size-8">
                              <AvatarFallback>
                                {getInitials(msg.senderName)}
                              </AvatarFallback>
                            </Avatar>
                          </MessageAvatar>
                          <MessageContent>
                            <MessageHeader className="gap-2">
                              <span>{msg.senderName}</span>
                              {msg.isInternal ? (
                                <Badge variant="destructive">
                                  Internal Note
                                </Badge>
                              ) : null}
                            </MessageHeader>

                            <Bubble
                              align={isMe ? "end" : "start"}
                              variant={
                                msg.isInternal
                                  ? "destructive"
                                  : isMe
                                    ? "tinted"
                                    : "muted"
                              }
                            >
                              <BubbleContent>
                                <TiptapRenderer content={msg.bodyChat} />
                              </BubbleContent>
                            </Bubble>

                            {msg.attachments.length > 0 ? (
                              <AttachmentList attachments={msg.attachments} />
                            ) : null}

                            <MessageFooter>
                              {formatDateTime(msg.createdAt)}
                            </MessageFooter>
                          </MessageContent>
                        </Message>
                      </MessageScrollerItem>
                    );
                  })}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton />
            </MessageScroller>
          </MessageScrollerProvider>
        </div>
      )}

      {canSendAny ? (
        <fetcher.Form
          method="post"
          encType="multipart/form-data"
          className="flex flex-col gap-3"
        >
          <input type="hidden" name="intent" value="send_chat" />
          <input
            type="hidden"
            name="isInternal"
            value={isInternal && canWriteInternalNote ? "true" : "false"}
          />

          {isInternal && canWriteInternalNote ? (
            <Marker variant="border">
              <MarkerIcon>
                <Lock />
              </MarkerIcon>
              <MarkerContent>
                Mode Internal Note aktif — pesan ini hanya terlihat oleh tim operasional dan manajemen.
              </MarkerContent>
            </Marker>
          ) : null}

          <FieldGroup>
            <Field data-invalid={Boolean(fetcher.data?.error) || undefined}>
              <FieldLabel className="sr-only" htmlFor="chat-attachments">
                Pesan Balasan
              </FieldLabel>
              <TiptapEditor
                name="bodyChat"
                resetKey={resetCounter}
                minHeightClass="min-h-24"
                placeholder={
                  isInternal
                    ? "Tulis catatan internal untuk tim..."
                    : "Tulis balasan untuk tiket ini..."
                }
                ariaInvalid={Boolean(fetcher.data?.error)}
              />
              {fetcher.data?.error ? (
                <FieldError>{fetcher.data.error}</FieldError>
              ) : null}
            </Field>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  ref={fileInputRef}
                  id="chat-attachments"
                  type="file"
                  name="attachments"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Paperclip data-icon="inline-start" />
                  Lampirkan File
                </Button>

                {selectedFiles.length > 0 ? (
                  <div className="flex items-center gap-1.5">
                    <Badge variant="secondary">
                      {selectedFiles.length} file dipilih
                    </Badge>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-xs"
                      onClick={clearFiles}
                      aria-label="Hapus file terpilih"
                    >
                      <X />
                    </Button>
                  </div>
                ) : null}

                {canWriteInternalNote ? (
                  <Field orientation="horizontal" className="w-auto">
                    <Switch
                      id="internal-note-switch"
                      checked={isInternal}
                      onCheckedChange={setIsInternal}
                    />
                    <FieldLabel
                      htmlFor="internal-note-switch"
                      className="cursor-pointer font-normal"
                    >
                      Internal Note
                    </FieldLabel>
                  </Field>
                ) : null}
              </div>

              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <Spinner data-icon="inline-start" />
                ) : (
                  <Send data-icon="inline-start" />
                )}
                {isSubmitting ? "Mengirim..." : "Kirim Pesan"}
              </Button>
            </div>
          </FieldGroup>
        </fetcher.Form>
      ) : null}
    </div>
  );
}
