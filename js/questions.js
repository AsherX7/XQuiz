// The FIRST option is always the correct one. app.js shuffles them on screen.
const QUESTIONS = {
  easy: [
    ["On which date is Christmas Day celebrated?", "25 December", "24 December", "31 December", "1 January"],
    ["Which reindeer has a glowing red nose?", "Rudolph", "Dasher", "Comet", "Prancer"],
    ["What traditionally sits on top of a Christmas tree?", "A star", "A bell", "A candle", "A wreath"],
    ["What do children hang up to be filled with presents?", "Stockings", "Hats", "Scarves", "Gloves"],
    ["Christmas celebrates the birth of whom?", "Jesus Christ", "Saint Peter", "Moses", "Saint Nicholas"],
    ["In which town was Jesus born, according to the Bible?", "Bethlehem", "Nazareth", "Jerusalem", "Jericho"],
    ["Under which plant do people traditionally kiss?", "Mistletoe", "Holly", "Ivy", "Pine"],
    ["What is a snowman's nose traditionally made from?", "A carrot", "A pebble", "A button", "A twig"],
    ["What does Santa Claus travel in?", "A sleigh", "A carriage", "A canoe", "A train"],
    ["What is the night before Christmas Day called?", "Christmas Eve", "Boxing Night", "Twelfth Night", "Advent Night"]
  ],
  medium: [
    ["Which country is known for starting the modern Christmas tree tradition?", "Germany", "Spain", "Russia", "Brazil"],
    ["Who wrote 'A Christmas Carol'?", "Charles Dickens", "Mark Twain", "Jane Austen", "Oscar Wilde"],
    ["What is Scrooge's first name?", "Ebenezer", "Jacob", "Bob", "Nathaniel"],
    ["In 'The Twelve Days of Christmas', what arrives on the fifth day?", "Gold rings", "French hens", "Calling birds", "Geese"],
    ["Which three gifts did the Magi bring?", "Gold, frankincense, myrrh", "Gold, silver, silk", "Myrrh, pearls, spices", "Incense, gold, wine"],
    ["The poinsettia is native to which country?", "Mexico", "India", "Norway", "Egypt"],
    ["What is 26 December called in the UK?", "Boxing Day", "Gift Day", "Epiphany", "Candlemas"],
    ["Which Italian sweet bread is a Christmas favourite?", "Panettone", "Focaccia", "Ciabatta", "Brioche"],
    ["What is the season leading up to Christmas called?", "Advent", "Lent", "Easter", "Pentecost"],
    ["How many reindeer pull the sleigh in 'A Visit from St. Nicholas'?", "Eight", "Six", "Nine", "Twelve"]
  ],
  hard: [
    ["Which city receives a Christmas tree from Norway every year?", "London", "Paris", "Berlin", "Dublin"],
    ["The town of Myra, home of Saint Nicholas, is in which modern country?", "Turkey", "Greece", "Italy", "Finland"],
    ["Which song did astronauts play from space in 1965?", "Jingle Bells", "Silent Night", "Deck the Halls", "Joy to the World"],
    ["Who commissioned the first commercial Christmas card in 1843?", "Henry Cole", "Charles Dickens", "Prince Albert", "Rowland Hill"],
    ["'Silent Night' was first performed in 1818 in which country?", "Austria", "Germany", "Switzerland", "England"],
    ["Who composed the melody of 'Silent Night'?", "Franz Gruber", "Joseph Mohr", "Franz Schubert", "Felix Mendelssohn"],
    ["Which reindeer's name is the German word for thunder?", "Donner", "Blitzen", "Vixen", "Cupid"],
    ["In which country is eating KFC at Christmas a popular custom?", "Japan", "Canada", "Kenya", "Peru"],
    ["Which of these countries reaches Christmas Day first?", "Kiribati", "New Zealand", "Japan", "Australia"],
    ["Who composed the ballet 'The Nutcracker'?", "Tchaikovsky", "Stravinsky", "Prokofiev", "Mozart"]
  ]
};
