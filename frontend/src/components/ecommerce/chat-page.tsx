"use client";

import AddCommentRounded from "@mui/icons-material/AddCommentRounded";
import ArrowBackRounded from "@mui/icons-material/ArrowBackRounded";
import AttachFileRounded from "@mui/icons-material/AttachFileRounded";
import ChatBubbleRounded from "@mui/icons-material/ChatBubbleRounded";
import CheckCircleRounded from "@mui/icons-material/CheckCircleRounded";
import CloseRounded from "@mui/icons-material/CloseRounded";
import DoneAllRounded from "@mui/icons-material/DoneAllRounded";
import InsertDriveFileRounded from "@mui/icons-material/InsertDriveFileRounded";
import LockRounded from "@mui/icons-material/LockRounded";
import SearchRounded from "@mui/icons-material/SearchRounded";
import SendRounded from "@mui/icons-material/SendRounded";
import SupportAgentRounded from "@mui/icons-material/SupportAgentRounded";
import {
  Alert,
  Avatar,
  Badge,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { io, type Socket } from "socket.io-client";
import { api } from "@/lib/api";
import type { ChatConversation, ChatMessage, User } from "@/lib/types";
import AuthDialog from "./auth-dialog";
import Footer from "./footer";
import Header from "./header";

const socketUrl = api.baseUrl.replace(/\/api\/?$/, "");
const emptyConversations: ChatConversation[] = [];

function userId(value: User | string | null | undefined) {
  return typeof value === "string" ? value : value?._id;
}

function userName(value: User | string | null | undefined, fallback = "Customer") {
  return typeof value === "string" ? fallback : value?.name ?? fallback;
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function shortTime(value?: string) {
  if (!value) return "";
  return new Intl.DateTimeFormat(undefined, {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(value));
}

function fullTime(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value));
}

function upsertMessage(messages: ChatMessage[], next: ChatMessage) {
  if (messages.some((message) => message._id === next._id)) return messages;
  return [...messages, next].sort(
    (a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime(),
  );
}

export default function ChatPage() {
  const { data: session, status } = useSession();
  const token = session?.accessToken;
  const [authOpen, setAuthOpen] = useState(false);
  const queryClient = useQueryClient();

  const profileQuery = useQuery({
    queryKey: ["profile", token],
    queryFn: () => api.profile(token!),
    enabled: Boolean(token),
  });

  const currentUser = profileQuery.data?.data ?? profileQuery.data?.user;
  const role = currentUser?.role;
  const isAdmin = role === "admin";

  const conversationsQuery = useQuery({
    queryKey: ["chat-conversations", token, role],
    queryFn: () => api.chatConversations(token!, role),
    enabled: Boolean(token) && Boolean(role),
  });

  const conversations = conversationsQuery.data?.data ?? emptyConversations;
  const [activeId, setActiveId] = useState<string>("");
  const [mobileListOpen, setMobileListOpen] = useState(true);
  const [search, setSearch] = useState("");

  const selectedId = activeId || conversations[0]?._id || "";
  const activeConversation = conversations.find((item) => item._id === selectedId);
  const hasOpenConversation = conversations.some(
    (conversation) => conversation.status === "open",
  );

  const createConversationMutation = useMutation({
    mutationFn: () =>
      api.createChatConversation(token!, {
        subject: isAdmin ? "Support Chat" : "Support Chat",
      }),
    onSuccess: (response) => {
      queryClient.invalidateQueries({ queryKey: ["chat-conversations"] });
      if (response.data?._id) {
        setActiveId(response.data._id);
        setMobileListOpen(false);
      }
    },
  });

  const closeConversationMutation = useMutation({
    mutationFn: (conversationId: string) => api.closeChatConversation(token!, conversationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["chat-conversations"] }),
  });

  const socketRef = useRef<Socket | null>(null);
  const selectedIdRef = useRef("");
  const currentUserIdRef = useRef<string | undefined>(undefined);
  const [typingUsers, setTypingUsers] = useState<Record<string, string>>({});

  useEffect(() => {
    selectedIdRef.current = selectedId;
    currentUserIdRef.current = currentUser?._id;
  }, [currentUser?._id, selectedId]);

  useEffect(() => {
    if (!token) return;

    const socket = io(socketUrl, {
      auth: { token },
      transports: ["websocket"],
    });

    socketRef.current = socket;

    socket.on("message:new", (message: ChatMessage) => {
      queryClient.setQueryData(
        ["chat-messages", token, message.conversation_id],
        (current: { data?: ChatMessage[] } | undefined) => ({
          ...(current ?? { success: true }),
          data: upsertMessage(current?.data ?? [], message),
        }),
      );
      queryClient.invalidateQueries({ queryKey: ["chat-conversations"] });
      queryClient.invalidateQueries({ queryKey: ["chat-unread"] });
    });

    socket.on("message:seen", ({ conversationId }: { conversationId: string }) => {
      queryClient.invalidateQueries({ queryKey: ["chat-messages", token, conversationId] });
      queryClient.invalidateQueries({ queryKey: ["chat-unread"] });
    });

    socket.on("message:delivered", ({ conversationId }: { conversationId: string }) => {
      queryClient.invalidateQueries({ queryKey: ["chat-messages", token, conversationId] });
    });

    socket.on("notification:new", () => {
      queryClient.invalidateQueries({ queryKey: ["chat-conversations"] });
      queryClient.invalidateQueries({ queryKey: ["chat-unread"] });
    });

    socket.on(
      "typing:start",
      ({
        conversationId,
        userId: typingUserId,
        name,
      }: {
        conversationId: string;
        userId: string;
        name: string;
      }) => {
        if (
          conversationId !== selectedIdRef.current ||
          typingUserId === currentUserIdRef.current
        ) {
          return;
        }

        setTypingUsers((current) => ({ ...current, [typingUserId]: name }));
      },
    );

    socket.on(
      "typing:stop",
      ({
        conversationId,
        userId: typingUserId,
      }: {
        conversationId: string;
        userId: string;
      }) => {
        if (conversationId !== selectedIdRef.current) return;
        setTypingUsers((current) => {
          const next = { ...current };
          delete next[typingUserId];
          return next;
        });
      },
    );

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [queryClient, token]);

  useEffect(() => {
    if (!selectedId || !socketRef.current) return;
    socketRef.current.emit("conversation:join", { conversationId: selectedId });
  }, [selectedId]);

  const filteredConversations = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return conversations;

    return conversations.filter((conversation) => {
      const customer = userName(conversation.user_id);
      const admin = userName(conversation.assigned_admin_id, "Support");
      return `${conversation.subject} ${customer} ${admin} ${conversation.lastMessage ?? ""}`
        .toLowerCase()
        .includes(query);
    });
  }, [conversations, search]);

  return (
    <Box sx={{ minHeight: "100vh", bgcolor: "#f3f6f8" }}>
      <Header />
      <Container maxWidth="xl" sx={{ py: { xs: 2, md: 3 } }}>
        {status === "loading" && (
          <Paper sx={{ minHeight: 520, display: "grid", placeItems: "center" }}>
            <Stack spacing={2} sx={{ alignItems: "center" }}>
              <CircularProgress />
              <Typography sx={{ color: "text.secondary" }}>Loading your account</Typography>
            </Stack>
          </Paper>
        )}

        {status !== "loading" && !token && (
          <Paper sx={{ minHeight: 520, display: "grid", placeItems: "center", p: 4 }}>
            <Box sx={{ textAlign: "center", maxWidth: 460 }}>
              <Box
                sx={{
                  width: 64,
                  height: 64,
                  display: "grid",
                  placeItems: "center",
                  mx: "auto",
                  mb: 2,
                  borderRadius: 2,
                  bgcolor: "#e3f4ef",
                  color: "primary.dark",
                }}
              >
                <LockRounded fontSize="large" />
              </Box>
              <Typography variant="h4">Sign in to open messages</Typography>
              <Typography sx={{ mt: 1.5, color: "text.secondary", lineHeight: 1.8 }}>
                Your support inbox is tied to your account so messages stay private and synced.
              </Typography>
              <Button variant="contained" sx={{ mt: 3 }} onClick={() => setAuthOpen(true)}>
                Sign in
              </Button>
            </Box>
          </Paper>
        )}

        {token && (
          <Paper
            sx={{
              height: { xs: "calc(100vh - 108px)", md: "calc(100vh - 126px)" },
              minHeight: 620,
              overflow: "hidden",
              border: "1px solid rgba(15, 118, 110, 0.12)",
              boxShadow: "0 24px 80px rgba(16, 32, 29, 0.10)",
            }}
          >
            <Stack direction="row" sx={{ height: "100%" }}>
              <ConversationList
                conversations={filteredConversations}
                activeId={selectedId}
                currentUser={currentUser}
                isAdmin={isAdmin}
                loading={profileQuery.isLoading || conversationsQuery.isLoading}
                error={conversationsQuery.error?.message}
                search={search}
                mobileOpen={mobileListOpen}
                creating={createConversationMutation.isPending}
                hasOpenConversation={hasOpenConversation}
                onSearch={setSearch}
                onCreate={() => createConversationMutation.mutate()}
                onSelect={(conversationId) => {
                  setActiveId(conversationId);
                  setMobileListOpen(false);
                }}
              />

              <ChatThread
                token={token}
                conversation={activeConversation}
                currentUser={currentUser}
                isAdmin={isAdmin}
                typingUsers={typingUsers}
                mobileListOpen={mobileListOpen}
                closing={closeConversationMutation.isPending}
                onBack={() => setMobileListOpen(true)}
                onCreate={() => createConversationMutation.mutate()}
                hasOpenConversation={hasOpenConversation}
                onTypingStart={(conversationId) =>
                  socketRef.current?.emit("typing:start", { conversationId })
                }
                onTypingStop={(conversationId) =>
                  socketRef.current?.emit("typing:stop", { conversationId })
                }
                onCloseConversation={() => {
                  if (activeConversation) {
                    closeConversationMutation.mutate(activeConversation._id);
                  }
                }}
              />
            </Stack>
          </Paper>
        )}
      </Container>
      <Footer />
      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
    </Box>
  );
}

function ConversationList({
  conversations,
  activeId,
  currentUser,
  isAdmin,
  loading,
  error,
  search,
  mobileOpen,
  creating,
  hasOpenConversation,
  onSearch,
  onCreate,
  onSelect,
}: {
  conversations: ChatConversation[];
  activeId: string;
  currentUser?: User;
  isAdmin: boolean;
  loading: boolean;
  error?: string;
  search: string;
  mobileOpen: boolean;
  creating: boolean;
  hasOpenConversation: boolean;
  onSearch: (value: string) => void;
  onCreate: () => void;
  onSelect: (conversationId: string) => void;
}) {
  return (
    <Box
      sx={{
        width: { xs: "100%", md: 390 },
        flexShrink: 0,
        display: { xs: mobileOpen ? "flex" : "none", md: "flex" },
        flexDirection: "column",
        borderRight: "1px solid rgba(15, 118, 110, 0.12)",
        bgcolor: "white",
      }}
    >
      <Box sx={{ p: 2.2, borderBottom: "1px solid rgba(15, 118, 110, 0.10)" }}>
        <Stack direction="row" spacing={1.5} sx={{ alignItems: "center", mb: 2 }}>
          <Avatar sx={{ bgcolor: "primary.main", width: 44, height: 44 }}>
            {initials(currentUser?.name ?? "Me")}
          </Avatar>
          <Box sx={{ minWidth: 0, flex: 1 }}>
            <Typography variant="h5" sx={{ lineHeight: 1, fontWeight: 950 }}>
              Chats
            </Typography>
            <Typography noWrap sx={{ color: "text.secondary", fontSize: 13, mt: 0.5 }}>
              {isAdmin ? "Support inbox" : "LuxeCart support"}
            </Typography>
          </Box>
          {!isAdmin && !hasOpenConversation && (
            <Tooltip title="Start support chat">
              <span>
                <IconButton
                  aria-label="Start support chat"
                  onClick={onCreate}
                  disabled={creating}
                  sx={{ bgcolor: "#eef6f4", color: "primary.dark" }}
                >
                  <AddCommentRounded />
                </IconButton>
              </span>
            </Tooltip>
          )}
        </Stack>
        <TextField
          value={search}
          onChange={(event) => onSearch(event.target.value)}
          placeholder="Search Messenger"
          size="small"
          fullWidth
          slotProps={{
            input: {
              startAdornment: (
                <InputAdornment position="start">
                  <SearchRounded fontSize="small" />
                </InputAdornment>
              ),
            },
          }}
          sx={{
            "& .MuiOutlinedInput-root": {
              bgcolor: "#f0f2f5",
              borderRadius: 6,
              "& fieldset": { border: 0 },
            },
          }}
        />
      </Box>

      <Box sx={{ flex: 1, overflowY: "auto", p: 1 }}>
        {loading && (
          <Stack spacing={2} sx={{ alignItems: "center", py: 8 }}>
            <CircularProgress size={28} />
            <Typography sx={{ color: "text.secondary" }}>Loading conversations</Typography>
          </Stack>
        )}
        {error && <Alert severity="error">{error}</Alert>}
        {!loading && !error && !conversations.length && (
          <Box sx={{ textAlign: "center", px: 3, py: 8 }}>
            <ChatBubbleRounded sx={{ fontSize: 52, color: "primary.main" }} />
            <Typography sx={{ fontWeight: 900, mt: 1 }}>No chats yet</Typography>
            <Typography sx={{ color: "text.secondary", mt: 0.5, lineHeight: 1.7 }}>
              Start a conversation and support will reply here.
            </Typography>
            {!isAdmin && (
              <Button
                variant="contained"
                startIcon={<AddCommentRounded />}
                sx={{ mt: 2 }}
                disabled={creating}
                onClick={onCreate}
              >
                New chat
              </Button>
            )}
          </Box>
        )}
        {conversations.map((conversation) => (
          <ConversationRow
            key={conversation._id}
            conversation={conversation}
            active={conversation._id === activeId}
            isAdmin={isAdmin}
            onClick={() => onSelect(conversation._id)}
          />
        ))}
      </Box>
    </Box>
  );
}

function ConversationRow({
  conversation,
  active,
  isAdmin,
  onClick,
}: {
  conversation: ChatConversation;
  active: boolean;
  isAdmin: boolean;
  onClick: () => void;
}) {
  const displayName = isAdmin
    ? userName(conversation.user_id)
    : userName(conversation.assigned_admin_id, "LuxeCart Support");
  const preview = conversation.lastMessage || "No messages yet";

  return (
    <Button
      fullWidth
      color="inherit"
      onClick={onClick}
      sx={{
        justifyContent: "flex-start",
        textAlign: "left",
        borderRadius: 2,
        p: 1.3,
        mb: 0.5,
        bgcolor: active ? "#e7f3ff" : "transparent",
        "&:hover": { bgcolor: active ? "#e7f3ff" : "#f0f2f5" },
      }}
    >
      <Stack direction="row" spacing={1.3} sx={{ width: "100%", alignItems: "center" }}>
        <Badge
          color="success"
          overlap="circular"
          variant={conversation.status === "open" ? "dot" : "standard"}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Avatar sx={{ bgcolor: isAdmin ? "#1877f2" : "primary.main" }}>
            {initials(displayName)}
          </Avatar>
        </Badge>
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center" }}>
            <Typography noWrap sx={{ fontWeight: 900, flex: 1 }}>
              {displayName}
            </Typography>
            <Typography sx={{ color: "text.secondary", fontSize: 12 }}>
              {shortTime(conversation.lastMessageAt ?? conversation.updatedAt)}
            </Typography>
          </Stack>
          <Typography noWrap sx={{ color: "text.secondary", fontSize: 13 }}>
            {preview}
          </Typography>
        </Box>
      </Stack>
    </Button>
  );
}

function ChatThread({
  token,
  conversation,
  currentUser,
  isAdmin,
  typingUsers,
  mobileListOpen,
  closing,
  onBack,
  onCreate,
  hasOpenConversation,
  onTypingStart,
  onTypingStop,
  onCloseConversation,
}: {
  token: string;
  conversation?: ChatConversation;
  currentUser?: User;
  isAdmin: boolean;
  typingUsers: Record<string, string>;
  mobileListOpen: boolean;
  closing: boolean;
  onBack: () => void;
  onCreate: () => void;
  hasOpenConversation: boolean;
  onTypingStart: (conversationId: string) => void;
  onTypingStop: (conversationId: string) => void;
  onCloseConversation: () => void;
}) {
  const queryClient = useQueryClient();
  const [text, setText] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const messagesQuery = useQuery({
    queryKey: ["chat-messages", token, conversation?._id],
    queryFn: () => api.chatMessages(token, conversation!._id),
    enabled: Boolean(token && conversation?._id),
  });

  const messages = messagesQuery.data?.data ?? [];

  useEffect(() => {
    if (!conversation?._id) return;
    api.markChatSeen(token, conversation._id)
      .then(() => {
        queryClient.invalidateQueries({ queryKey: ["chat-unread"] });
      })
      .catch(() => undefined);
  }, [conversation?._id, queryClient, token]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages.length, conversation?._id]);

  const sendMutation = useMutation({
    mutationFn: () =>
      api.sendChatMessage(token, conversation!._id, {
        text: text.trim(),
        attachments,
      }),
    onSuccess: (response) => {
      if (response.data && conversation?._id) {
        queryClient.setQueryData(
          ["chat-messages", token, conversation._id],
          (current: { data?: ChatMessage[] } | undefined) => ({
            ...(current ?? { success: true }),
            data: upsertMessage(current?.data ?? [], response.data!),
          }),
        );
      }
      setText("");
      setAttachments([]);
      queryClient.invalidateQueries({ queryKey: ["chat-conversations"] });
    },
  });

  const canSend =
    Boolean(conversation) &&
    conversation?.status === "open" &&
    (text.trim().length > 0 || attachments.length > 0) &&
    !sendMutation.isPending;

  const peerName = conversation
    ? isAdmin
      ? userName(conversation.user_id)
      : userName(conversation.assigned_admin_id, "LuxeCart Support")
    : "Messages";

  const handleTyping = (value: string) => {
    setText(value);
    if (!conversation?._id) return;

    onTypingStart(conversation._id);
    if (typingTimerRef.current) clearTimeout(typingTimerRef.current);
    typingTimerRef.current = setTimeout(() => {
      onTypingStop(conversation._id);
    }, 900);
  };

  if (!conversation) {
    return (
      <Box
        sx={{
          flex: 1,
          display: { xs: mobileListOpen ? "none" : "grid", md: "grid" },
          placeItems: "center",
          p: 4,
          bgcolor: "#f7f8fb",
        }}
      >
        <Box sx={{ textAlign: "center", maxWidth: 430 }}>
          <SupportAgentRounded sx={{ fontSize: 68, color: "#1877f2" }} />
          <Typography variant="h4" sx={{ mt: 1 }}>
            Select a conversation
          </Typography>
          <Typography sx={{ color: "text.secondary", mt: 1.2, lineHeight: 1.8 }}>
            Open a chat from the inbox or start a new support conversation.
          </Typography>
          {!isAdmin && !hasOpenConversation && (
            <Button variant="contained" startIcon={<AddCommentRounded />} sx={{ mt: 2.5 }} onClick={onCreate}>
              Start chat
            </Button>
          )}
        </Box>
      </Box>
    );
  }

  return (
    <Box
      sx={{
        flex: 1,
        minWidth: 0,
        display: { xs: mobileListOpen ? "none" : "flex", md: "flex" },
        flexDirection: "column",
        bgcolor: "#ffffff",
      }}
    >
      <Stack
        direction="row"
        spacing={1.5}
        sx={{
          alignItems: "center",
          px: { xs: 1.5, sm: 2.5 },
          py: 1.5,
          borderBottom: "1px solid rgba(15, 118, 110, 0.10)",
        }}
      >
        <IconButton aria-label="Back to conversations" onClick={onBack} sx={{ display: { md: "none" } }}>
          <ArrowBackRounded />
        </IconButton>
        <Avatar sx={{ bgcolor: "#1877f2" }}>{initials(peerName)}</Avatar>
        <Box sx={{ flex: 1, minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: 950, lineHeight: 1.2 }}>
            {peerName}
          </Typography>
          <Stack direction="row" spacing={1} sx={{ alignItems: "center", mt: 0.3 }}>
            <Chip
              size="small"
              label={conversation.status}
              color={conversation.status === "open" ? "success" : "default"}
              sx={{ height: 20, textTransform: "capitalize", fontWeight: 800 }}
            />
            <Typography noWrap sx={{ color: "text.secondary", fontSize: 12 }}>
              {conversation.subject}
            </Typography>
          </Stack>
        </Box>
        {isAdmin && conversation.status === "open" && (
          <Button
            color="inherit"
            variant="outlined"
            size="small"
            startIcon={<CheckCircleRounded />}
            disabled={closing}
            onClick={onCloseConversation}
          >
            Close
          </Button>
        )}
      </Stack>

      {sendMutation.error && (
        <Alert severity="error" sx={{ borderRadius: 0 }}>
          {sendMutation.error.message}
        </Alert>
      )}

      <Box sx={{ flex: 1, overflowY: "auto", px: { xs: 1.5, sm: 3 }, py: 2.5, bgcolor: "#f7f8fb" }}>
        {messagesQuery.isLoading && (
          <Stack spacing={2} sx={{ alignItems: "center", py: 8 }}>
            <CircularProgress />
            <Typography sx={{ color: "text.secondary" }}>Loading messages</Typography>
          </Stack>
        )}
        {messagesQuery.error && <Alert severity="error">{messagesQuery.error.message}</Alert>}
        {!messagesQuery.isLoading && !messages.length && !messagesQuery.error && (
          <Box sx={{ textAlign: "center", py: 8 }}>
            <Avatar sx={{ width: 72, height: 72, bgcolor: "#1877f2", mx: "auto", mb: 1.5 }}>
              <SupportAgentRounded fontSize="large" />
            </Avatar>
            <Typography sx={{ fontWeight: 950, fontSize: 22 }}>You are connected</Typography>
            <Typography sx={{ color: "text.secondary", mt: 0.8 }}>
              Send a message to begin this conversation.
            </Typography>
          </Box>
        )}
        <Stack spacing={1.2}>
          {messages.map((message) => (
            <MessageBubble
              key={message._id}
              message={message}
              mine={userId(message.sender_id) === currentUser?._id}
            />
          ))}
          {Object.values(typingUsers).length > 0 && (
            <Stack direction="row" spacing={1} sx={{ alignItems: "center", pl: 1 }}>
              <Avatar sx={{ width: 28, height: 28, bgcolor: "#1877f2", fontSize: 12 }}>
                {initials(Object.values(typingUsers)[0])}
              </Avatar>
              <Box sx={{ px: 1.5, py: 1, borderRadius: 5, bgcolor: "white", boxShadow: "0 1px 2px rgba(0,0,0,.08)" }}>
                <Typography sx={{ color: "text.secondary", fontSize: 13 }}>
                  {Object.values(typingUsers)[0]} is typing...
                </Typography>
              </Box>
            </Stack>
          )}
          <Box ref={scrollRef} />
        </Stack>
      </Box>

      <Box sx={{ p: { xs: 1.3, sm: 2 }, borderTop: "1px solid rgba(15, 118, 110, 0.10)" }}>
        {attachments.length > 0 && (
          <Stack direction="row" spacing={1} sx={{ mb: 1, flexWrap: "wrap", gap: 1 }}>
            {attachments.map((file) => (
              <Chip
                key={`${file.name}-${file.size}`}
                icon={<InsertDriveFileRounded />}
                label={file.name}
                onDelete={() =>
                  setAttachments((current) => current.filter((item) => item !== file))
                }
                deleteIcon={<CloseRounded />}
                sx={{ maxWidth: 260 }}
              />
            ))}
          </Stack>
        )}
        {conversation.status === "closed" ? (
          <Alert severity="info">This conversation is closed.</Alert>
        ) : (
          <Stack direction="row" spacing={1} sx={{ alignItems: "flex-end" }}>
            <input
              ref={fileInputRef}
              type="file"
              hidden
              multiple
              accept="image/jpeg,image/png,image/webp,application/pdf"
              onChange={(event) => {
                const files = Array.from(event.target.files ?? []).slice(0, 3);
                setAttachments(files);
                event.target.value = "";
              }}
            />
            <Tooltip title="Attach images or PDF">
              <IconButton
                aria-label="Attach images or PDF"
                onClick={() => fileInputRef.current?.click()}
                sx={{ bgcolor: "#f0f2f5" }}
              >
                <AttachFileRounded />
              </IconButton>
            </Tooltip>
            <TextField
              value={text}
              onChange={(event) => handleTyping(event.target.value)}
              placeholder="Aa"
              minRows={1}
              maxRows={5}
              multiline
              fullWidth
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  if (canSend) sendMutation.mutate();
                }
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  bgcolor: "#f0f2f5",
                  borderRadius: 6,
                  px: 1.5,
                  "& fieldset": { border: 0 },
                },
              }}
            />
            <Tooltip title="Send">
              <span>
                <IconButton
                  aria-label="Send message"
                  disabled={!canSend}
                  onClick={() => sendMutation.mutate()}
                  sx={{
                    bgcolor: canSend ? "#1877f2" : "#f0f2f5",
                    color: canSend ? "white" : "text.disabled",
                    "&:hover": { bgcolor: canSend ? "#166fe5" : "#f0f2f5" },
                  }}
                >
                  {sendMutation.isPending ? <CircularProgress size={22} color="inherit" /> : <SendRounded />}
                </IconButton>
              </span>
            </Tooltip>
          </Stack>
        )}
      </Box>
    </Box>
  );
}

function MessageBubble({ message, mine }: { message: ChatMessage; mine: boolean }) {
  return (
    <Stack direction="row" sx={{ justifyContent: mine ? "flex-end" : "flex-start" }}>
      <Box sx={{ maxWidth: { xs: "86%", sm: "68%" } }}>
        <Tooltip title={fullTime(message.createdAt)} placement={mine ? "left" : "right"}>
          <Box
            sx={{
              px: 1.6,
              py: 1.1,
              borderRadius: mine ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
              bgcolor: mine ? "#1877f2" : "#ffffff",
              color: mine ? "white" : "text.primary",
              boxShadow: mine ? "none" : "0 1px 2px rgba(0,0,0,.08)",
            }}
          >
            {message.text && (
              <Typography sx={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", lineHeight: 1.45 }}>
                {message.text}
              </Typography>
            )}
            {message.attachments.length > 0 && (
              <Stack spacing={1} sx={{ mt: message.text ? 1 : 0 }}>
                {message.attachments.map((attachment) =>
                  attachment.type === "image" ? (
                    <Box
                      key={attachment.url}
                      component="img"
                      src={`${socketUrl}${attachment.url}`}
                      alt={attachment.filename}
                      sx={{
                        display: "block",
                        maxHeight: 260,
                        width: "100%",
                        objectFit: "cover",
                        borderRadius: 2,
                      }}
                    />
                  ) : (
                    <Button
                      key={attachment.url}
                      component="a"
                      href={`${socketUrl}${attachment.url}`}
                      target="_blank"
                      rel="noreferrer"
                      color="inherit"
                      startIcon={<InsertDriveFileRounded />}
                      sx={{ justifyContent: "flex-start", px: 0, color: mine ? "white" : "primary.main" }}
                    >
                      {attachment.filename}
                    </Button>
                  ),
                )}
              </Stack>
            )}
          </Box>
        </Tooltip>
        <Stack
          direction="row"
          spacing={0.5}
          sx={{
            mt: 0.4,
            alignItems: "center",
            justifyContent: mine ? "flex-end" : "flex-start",
            color: "text.secondary",
          }}
        >
          <Typography sx={{ fontSize: 11 }}>{shortTime(message.createdAt)}</Typography>
          {mine && <DoneAllRounded sx={{ fontSize: 14, color: message.status === "read" ? "#1877f2" : "text.secondary" }} />}
        </Stack>
      </Box>
    </Stack>
  );
}
