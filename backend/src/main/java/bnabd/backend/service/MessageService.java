package bnabd.backend.service;

import bnabd.backend.dto.MessageDto;
import bnabd.backend.dto.ConversationDto;
import bnabd.backend.entity.Message;
import bnabd.backend.entity.Property;
import bnabd.backend.entity.User;
import bnabd.backend.repository.MessageRepository;
import bnabd.backend.repository.PropertyRepository;
import bnabd.backend.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;

    @Transactional
    public MessageDto sendMessage(MessageDto dto, String senderEmail) {
        User sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono nadawcy"));

        User receiver = userRepository.findById(dto.receiverId())
                .orElseThrow(() -> new RuntimeException("Nie znaleziono odbiorcy"));

        Property property = propertyRepository.findById(dto.propertyId())
                .orElseThrow(() -> new RuntimeException("Nie znaleziono nieruchomości"));

        if (sender.getId().equals(receiver.getId())) {
            throw new IllegalArgumentException("Nie można wysłać wiadomości do siebie.");
        }

        Long hostId = property.getHost().getId();
        if (!hostId.equals(sender.getId()) && !hostId.equals(receiver.getId())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "W rozmowie dotyczącej oferty musi uczestniczyć jej gospodarz."
            );
        }

        if (dto.content() == null || dto.content().trim().isEmpty()) {
            throw new IllegalArgumentException("Treść wiadomości nie może być pusta.");
        }

        Message message = new Message();
        message.setSender(sender);
        message.setReceiver(receiver);
        message.setProperty(property);
        message.setContent(dto.content());

        return mapToDto(messageRepository.save(message));
    }

    public List<MessageDto> getChatHistory(Long propertyId, Long withUserId, String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono zalogowanego użytkownika"));

        return messageRepository.findChatHistory(propertyId, currentUser.getId(), withUserId)
                .stream()
                .map(this::mapToDto)
                .toList();
    }

    public List<ConversationDto> getUserConversations(String currentUserEmail) {
        User currentUser = userRepository.findByEmail(currentUserEmail)
                .orElseThrow(() -> new RuntimeException("Nie znaleziono użytkownika"));

        Long currentUserId = currentUser.getId();

        // Pobieranie wszystkich wiadomości, gdzie użytkownik był nadawcą lub odbiorcą
        List<Message> allUserMessages = messageRepository.findAllBySenderIdOrReceiverId(currentUserId, currentUserId);

        // Grupowanie wiadomości po unikalnym kluczu konwersacji
        return allUserMessages.stream()
                .collect(java.util.stream.Collectors.groupingBy(msg -> {
                    Long otherUserId = msg.getSender().getId().equals(currentUserId)
                            ? msg.getReceiver().getId()
                            : msg.getSender().getId();
                    return msg.getProperty().getId() + "_" + otherUserId;
                }))
                .values().stream()
                .map(messagesInChat -> {
                    Message lastMessage = messagesInChat.stream()
                            .max(java.util.Comparator.comparing(Message::getSentAt))
                            .orElseThrow();

                    User otherUser = lastMessage.getSender().getId().equals(currentUserId)
                            ? lastMessage.getReceiver()
                            : lastMessage.getSender();

                    return new ConversationDto(
                            lastMessage.getProperty().getId(),
                            lastMessage.getProperty().getTitle(),
                            otherUser.getId(),
                            otherUser.getName(),
                            lastMessage.getContent(),
                            lastMessage.getSentAt()
                    );
                })
                .sorted(java.util.Comparator.comparing(ConversationDto::lastMessageAt).reversed())
                .toList();
    }

    private MessageDto mapToDto(Message message) {
        return new MessageDto(
                message.getId(),
                message.getSender().getId(),
                message.getReceiver().getId(),
                message.getProperty().getId(),
                message.getContent(),
                message.getSentAt()
        );
    }
}
