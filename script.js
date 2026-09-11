const textInput = document.getElementById("textInput");
const analyzeBtn = document.getElementById("analyzeBtn");

const wordCount = document.getElementById("wordCount");
const characterCount = document.getElementById("characterCount");
const sentenceCount = document.getElementById("sentenceCount");
const readingTime = document.getElementById("readingTime");

const readabilityScore = document.getElementById("readabilityScore");
const readabilityLevel = document.getElementById("readabilityLevel");
const wordFrequency = document.getElementById("wordFrequency");

const complexCount = document.getElementById("complexCount");
const complexSentences = document.getElementById("complexSentences");
const highlightedText = document.getElementById("highlightedText");
const insight = document.getElementById("insight");

const stopWords = [
    "the", "and", "is", "are", "was", "were", "a", "an",
    "to", "of", "in", "on", "for", "with", "as", "by",
    "at", "from", "this", "that", "it", "be", "or",
    "but", "not", "can", "has", "have", "had", "will",
    "would", "about", "into", "their", "they", "them",
    "he", "she", "his", "her", "we", "you", "your"
];

function countSyllables(word) {
    word = word.toLowerCase().replace(/[^a-z]/g, "");

    if (word.length <= 3) return 1;

    word = word.replace(/e$/, "");

    const groups = word.match(/[aeiouy]+/g);

    return groups ? groups.length : 1;
}

analyzeBtn.addEventListener("click", function () {
    const text = textInput.value.trim();

    if (!text) {
        alert("Please enter some text.");
        return;
    }

    // Remove citation markers such as [20], [21], [k]
    const cleanText = text.replace(/\[[^\]]+\]/g, "");

    const words = cleanText.split(/\s+/);
    const sentences = cleanText.match(/[^.!?]+[.!?]+|[^.!?]+$/g) || [];

    const cleanWords = words.map(word =>
        word.toLowerCase().replace(/[^a-z]/g, "")
    );

    const syllables = words.reduce(
        (total, word) => total + countSyllables(word), 0
    );

    const readability = Math.round(
        206.835 -
        1.015 * (words.length / sentences.length) -
        84.6 * (syllables / words.length)
    );

    const frequency = {};

    cleanWords.forEach(word => {
        if (!word || stopWords.includes(word)) return;
        frequency[word] = (frequency[word] || 0) + 1;
    });

    const topWords = Object.entries(frequency)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 10);

    const complex = sentences.filter(sentence =>
        sentence.trim().split(/\s+/).length >= 25
    );

    wordCount.textContent = words.length;
    characterCount.textContent = cleanText.length;
    sentenceCount.textContent = sentences.length;
    readingTime.textContent = Math.ceil(words.length / 200) + " min";

    readabilityScore.textContent = readability;

    readabilityLevel.textContent =
        readability >= 70 ? "Easy to read" :
        readability >= 50 ? "Moderately difficult" :
        "Difficult to read";

    wordFrequency.innerHTML = topWords.map(([word, count]) => `
        <div class="frequency-item">
            <span>${word}</span>
            <strong>${count}</strong>
        </div>
    `).join("");

    complexCount.textContent = complex.length + " complex sentences";

    complexSentences.innerHTML = complex.map(sentence => `
        <div class="complex-sentence">${sentence.trim()}</div>
    `).join("");

    highlightedText.innerHTML = "";
    insight.style.display = "none";

    sentences.forEach(sentence => {
        const item = document.createElement("span");
        const trimmed = sentence.trim();
        const count = trimmed.split(/\s+/).length;

        item.textContent = trimmed + " ";

        if (count >= 25) {
            item.className = "complex-highlight";

            item.addEventListener("click", function () {
                insight.style.display = "block";
                insight.innerHTML = `
                    <strong>Why was this flagged?</strong>
                    <p>${count} words. This sentence may be difficult to read because it is quite long.</p>
                `;
            });
        }

        highlightedText.appendChild(item);
    });
});