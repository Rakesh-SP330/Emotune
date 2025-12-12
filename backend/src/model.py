import torch
import torch.nn as nn
from torchvision import models
from .config import Config

class EmotionResNet(nn.Module):
    def __init__(self):
        super(EmotionResNet, self).__init__()
        
        # Load pre-trained ResNet18
        self.resnet = models.resnet18(pretrained=True)
        
        # Modify the first convolutional layer to accept 1 channel instead of 3
        # Original: nn.Conv2d(3, 64, kernel_size=7, stride=2, padding=3, bias=False)
        self.resnet.conv1 = nn.Conv2d(1, 64, kernel_size=7, stride=2, padding=3, bias=False)
        
        # Modify the final fully connected layer to output NUM_CLASSES
        # Original: nn.Linear(512, 1000)
        num_ftrs = self.resnet.fc.in_features
        self.resnet.fc = nn.Linear(num_ftrs, Config.NUM_CLASSES)

    def forward(self, x):
        return self.resnet(x)

if __name__ == "__main__":
    model = EmotionResNet()
    print("Model architecture created successfully.")
    
    # Test with a random input
    dummy_input = torch.randn(1, 1, 48, 48)
    output = model(dummy_input)
    print(f"Output shape: {output.shape}")
