import pandas as pd
import numpy as np
import torch
from torch.utils.data import Dataset, DataLoader
from torchvision import transforms
from .config import Config

class FER2013Dataset(Dataset):
    def __init__(self, pixels, emotions, transform=None):
        self.pixels = pixels
        self.emotions = emotions
        self.transform = transform

    def __len__(self):
        return len(self.pixels)

    def __getitem__(self, idx):
        image = self.pixels[idx].reshape(48, 48).astype(np.uint8)
        image = image[:, :, np.newaxis] # Add channel dimension (48, 48, 1)
        
        if self.transform:
            image = self.transform(image)
        
        emotion = self.emotions[idx]
        return image, torch.tensor(emotion, dtype=torch.long)

def load_data():
    print(f"Loading data from {Config.DATASET_PATH}...")
    data = pd.read_csv(Config.DATASET_PATH)
    
    train_data = data[data['Usage'] == 'Training']
    val_data = data[data['Usage'] == 'PublicTest']
    test_data = data[data['Usage'] == 'PrivateTest']
    
    def prepare_data(df):
        pixels = df['pixels'].apply(lambda x: np.fromstring(x, sep=' ')).values
        pixels = np.vstack(pixels)
        emotions = df['emotion'].values
        return pixels, emotions

    X_train, y_train = prepare_data(train_data)
    X_val, y_val = prepare_data(val_data)
    X_test, y_test = prepare_data(test_data)
    
    return (X_train, y_train), (X_val, y_val), (X_test, y_test)

def get_dataloaders():
    (X_train, y_train), (X_val, y_val), (X_test, y_test) = load_data()
    
    train_transform = transforms.Compose([
        transforms.ToPILImage(),
        transforms.RandomHorizontalFlip(),
        transforms.RandomRotation(15),
        transforms.RandomCrop(48, padding=4),
        transforms.ColorJitter(brightness=0.2, contrast=0.2),
        transforms.ToTensor(), # Converts to [0, 1]
        transforms.Normalize(mean=[0.5], std=[0.5]) # Normalize for ResNet (though typically it's ImageNet stats, 0.5 is fine for grayscale)
    ])
    
    val_transform = transforms.Compose([
        transforms.ToPILImage(),
        transforms.ToTensor(),
        transforms.Normalize(mean=[0.5], std=[0.5])
    ])
    
    train_dataset = FER2013Dataset(X_train, y_train, transform=train_transform)
    val_dataset = FER2013Dataset(X_val, y_val, transform=val_transform)
    test_dataset = FER2013Dataset(X_test, y_test, transform=val_transform)
    
    train_loader = DataLoader(train_dataset, batch_size=Config.BATCH_SIZE, shuffle=True)
    val_loader = DataLoader(val_dataset, batch_size=Config.BATCH_SIZE, shuffle=False)
    test_loader = DataLoader(test_dataset, batch_size=Config.BATCH_SIZE, shuffle=False)
    
    return train_loader, val_loader, test_loader
