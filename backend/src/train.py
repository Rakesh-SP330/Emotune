import torch
import torch.nn as nn
import torch.optim as optim
import os
from .config import Config
from .data_loader import get_dataloaders
from .model import EmotionResNet

def train_model():
    # Device configuration
    device = torch.device('cuda' if torch.cuda.is_available() else 'cpu')
    print(f"Using device: {device}")
    
    # Hyperparameters
    num_epochs = Config.EPOCHS
    learning_rate = Config.LEARNING_RATE
    
    # Data loaders
    train_loader, val_loader, test_loader = get_dataloaders()
    
    # Model
    model = EmotionResNet().to(device)
    
    # Loss and optimizer
    criterion = nn.CrossEntropyLoss()
    optimizer = optim.Adam(model.parameters(), lr=learning_rate)
    
    # Training loop
    total_step = len(train_loader)
    best_acc = 0.0
    
    for epoch in range(num_epochs):
        model.train()
        for i, (images, labels) in enumerate(train_loader):
            images = images.to(device)
            labels = labels.to(device)
            
            # Forward pass
            outputs = model(images)
            loss = criterion(outputs, labels)
            
            # Backward and optimize
            optimizer.zero_grad()
            loss.backward()
            optimizer.step()
            
            if (i+1) % 100 == 0:
                print(f'Epoch [{epoch+1}/{num_epochs}], Step [{i+1}/{total_step}], Loss: {loss.item():.4f}')
        
        # Validation
        model.eval()
        with torch.no_grad():
            correct = 0
            total = 0
            for images, labels in val_loader:
                images = images.to(device)
                labels = labels.to(device)
                outputs = model(images)
                _, predicted = torch.max(outputs.data, 1)
                total += labels.size(0)
                correct += (predicted == labels).sum().item()
            
            acc = 100 * correct / total
            print(f'Validation Accuracy: {acc:.2f}%')
            
            # Save best model
            if acc > best_acc:
                best_acc = acc
                if not os.path.exists(Config.MODELS_DIR):
                    os.makedirs(Config.MODELS_DIR)
                torch.save(model.state_dict(), os.path.join(Config.MODELS_DIR, 'emotion_model.pth'))
                print("Model saved!")

if __name__ == '__main__':
    train_model()
