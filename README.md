# 📰 NewsHub - Personalized News Reader

A modern, elegant news reader application with personalized features, dark mode, and text-to-speech capabilities.

![NewsHub](https://img.shields.io/badge/version-2.0-blue) ![Status](https://img.shields.io/badge/status-active-success)

## ✨ Features

### 🔐 Authentication
- Secure account creation and login
- Session persistence
- User profile management

### 📱 Personalized Experience
- **Age-Based Content**: Customized news categories for different age groups
  - Kids (6-12): Science, Technology
  - Teens (13-17): Entertainment, Sports, Technology
  - Adults (18+): Business, General, Health, Science, Technology
  - Seniors (60+): Health, Science, General

### 🌍 Multi-Country Support
- United States
- United Kingdom
- Canada
- Australia
- India

### 🎨 Modern UI/UX
- Beautiful gradient design
- Smooth animations and transitions
- Responsive layout (mobile, tablet, desktop)
- Dark mode support
- Intuitive controls

### 🔊 Accessibility
- Text-to-speech for articles
- High contrast design
- Keyboard navigation support
- Screen reader friendly

### 📰 News Categories
- General
- Business
- Entertainment
- Health
- Science
- Sports
- Technology

## 🚀 Getting Started

### Quick Start
1. Open `index.html` in your web browser
2. Create an account or sign in
3. Select your age group and preferences
4. Start reading news!

### Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## 🎯 How to Use

1. **Create Account**
   - Enter a unique username
   - Choose a password (minimum 6 characters)
   - Confirm your password

2. **Browse News**
   - Select your age group for personalized content
   - Choose a news category
   - Select a country for regional news
   - Click on any article to read more

3. **Listen to News**
   - Click the speaker icon on any article
   - The article will be read aloud
   - Use the floating "Stop Reading" button to stop

4. **Toggle Dark Mode**
   - Click the sun/moon icon in the header
   - Your preference is saved automatically

## 📁 Project Structure

```
news-reader/
├── index.html          # Main HTML file
├── styles.css          # All styles and themes
├── app.js             # Application logic
├── README.md          # This file
└── old_files/         # Backup of previous versions
```

## 🔧 Technical Details

### Technologies Used
- **HTML5**: Semantic markup
- **CSS3**: Modern styling with CSS variables, Grid, Flexbox
- **JavaScript (ES6+)**: Object-oriented programming, Async/Await
- **NewsAPI**: Real-time news data
- **Web Speech API**: Text-to-speech functionality
- **LocalStorage**: User data persistence
- **SessionStorage**: Session management

### Key Features Implementation
- **Authentication**: LocalStorage for user credentials (demo purposes)
- **State Management**: Class-based architecture
- **API Integration**: RESTful API calls with error handling
- **Theming**: CSS variables for easy theme switching
- **Responsive Design**: Mobile-first approach with CSS Grid

## 🎨 Customization

### Change Theme Colors
Edit the CSS variables in `styles.css`:

```css
:root {
    --primary: #667eea;
    --secondary: #764ba2;
    --accent: #f093fb;
    /* ... more colors */
}
```

### Add More Countries
Edit the country select options in `index.html`:

```html
<option value="fr">France</option>
<option value="de">Germany</option>
```

### Modify Age Groups
Edit the `ageSettings` object in `app.js`:

```javascript
this.ageSettings = {
    kids: { categories: ['science', 'technology'] },
    // ... add more age groups
};
```

## 🔒 Security Notes

⚠️ **Important**: This is a demo application. For production use:

1. **Never store passwords in plain text**
   - Use proper password hashing (bcrypt, argon2)
   - Implement server-side authentication

2. **Protect API Keys**
   - Move API keys to environment variables
   - Use a backend proxy for API calls

3. **Add Input Validation**
   - Sanitize all user inputs
   - Implement CSRF protection
   - Add rate limiting

4. **Use HTTPS**
   - Always serve over secure connections
   - Implement Content Security Policy

## 📊 API Information

This app uses [NewsAPI.org](https://newsapi.org/) for fetching news articles.

- **Free Tier**: 100 requests per day
- **Rate Limit**: Consider caching for better performance
- **Attribution**: NewsAPI provides the data

## 🐛 Known Issues

- Speech synthesis may not work in some browsers (Safari iOS)
- API rate limits apply (100 requests/day on free tier)
- Some news sources may not provide images

## 🚀 Future Enhancements

- [ ] Backend authentication system
- [ ] Bookmarking favorite articles
- [ ] Sharing articles on social media
- [ ] Custom news sources
- [ ] Push notifications
- [ ] Offline mode with Service Workers
- [ ] Multiple language support
- [ ] News search functionality
- [ ] Article recommendations
- [ ] User preferences sync across devices

## 📝 License

This project is open source and available for educational purposes.

## 🤝 Contributing

Contributions are welcome! Feel free to:
- Report bugs
- Suggest new features
- Submit pull requests
- Improve documentation

## 📧 Contact

For questions or feedback, please open an issue in the repository.

---

**Made with ❤️ using modern web technologies**

*Last updated: August 2026*
