
document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("storeReviewForm");
  const averageElement = document.getElementById("reviewAverage");
  const averageStarsElement = document.getElementById("reviewAverageStars");
  const countElement = document.getElementById("reviewCount");
  const listElement = document.getElementById("reviewList");
  const messageElement = document.getElementById("reviewFormMessage");
  const submitButton = document.getElementById("reviewSubmit");

  if (!averageElement || !listElement) return;

  const pageSize = 10;
  let currentPage = 1;

  // Create pagination controls without changing index.html.
  const paginationElement = document.createElement("div");
  paginationElement.className = "review-pagination";
  paginationElement.setAttribute("aria-label", "Review pages");
  listElement.insertAdjacentElement("afterend", paginationElement);

  function createElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
  }

  function formatDate(dateString) {
    if (!dateString) return "";

    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return "";

    return date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric"
    });
  }

  function renderPagination(page, totalPages) {
    paginationElement.replaceChildren();

    if (totalPages <= 1) return;

    const previousButton = createElement(
      "button",
      "review-page-button",
      "Previous"
    );
    previousButton.type = "button";
    previousButton.disabled = page <= 1;
    previousButton.addEventListener("click", () => {
      if (currentPage > 1) loadReviews(currentPage - 1);
    });

    const pageLabel = createElement(
      "span",
      "review-page-label",
      `Page ${page} of ${totalPages}`
    );

    const nextButton = createElement(
      "button",
      "review-page-button",
      "Next"
    );
    nextButton.type = "button";
    nextButton.disabled = page >= totalPages;
    nextButton.addEventListener("click", () => {
      if (currentPage < totalPages) loadReviews(currentPage + 1);
    });

    paginationElement.append(previousButton, pageLabel, nextButton);
  }

  async function loadReviews(page = 1) {
    try {
      const response = await fetch(
        `/api/reviews?page=${page}&limit=${pageSize}`
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Could not load reviews.");
      }

      const reviews = Array.isArray(data.reviews) ? data.reviews : [];
      const average = Number(data.averageRating) || 0;
      const total = Number(data.totalReviews) || 0;
      const totalPages = Math.max(1, Number(data.totalPages) || 1);

      currentPage = Math.min(
        Math.max(1, Number(data.currentPage) || page),
        totalPages
      );

      averageElement.textContent = total > 0 ? average.toFixed(1) : "—";

      const roundedRating = Math.max(0, Math.min(5, Math.round(average)));
      if (averageStarsElement) {
        averageStarsElement.textContent =
          "★".repeat(roundedRating) + "☆".repeat(5 - roundedRating);

        averageStarsElement.setAttribute(
          "aria-label",
          total > 0 ? `${average.toFixed(1)} out of 5 stars` : "No ratings yet"
        );
      }

      if (countElement) {
        countElement.textContent =
          `${total} ${total === 1 ? "review" : "reviews"}`;
      }

      listElement.replaceChildren();

      if (reviews.length === 0) {
        listElement.appendChild(
          createElement(
            "p",
            "review-empty",
            "No reviews yet. Be the first to share your experience."
          )
        );

        renderPagination(currentPage, totalPages);
        return;
      }

      reviews.forEach((review) => {
        const card = createElement("article", "review-card");
        const heading = createElement("div", "review-card-heading");

        // The API uses reviewer_name, not name.
        const reviewerName =
          review.reviewer_name || review.name || "Customer";

        const name = createElement(
          "h4",
          "reviewer-name",
          reviewerName
        );

        const rating = Math.max(
          0,
          Math.min(5, Number(review.rating) || 0)
        );

        const stars = createElement(
          "div",
          "review-card-stars",
          "★".repeat(rating) + "☆".repeat(5 - rating)
        );

        stars.setAttribute("aria-label", `${rating} out of 5 stars`);

        heading.append(name, stars);
        card.appendChild(heading);

        const dateText = formatDate(
          review.created_at || review.createdAt
        );

        if (dateText) {
          card.appendChild(
            createElement("p", "review-date", dateText)
          );
        }

        card.appendChild(
          createElement("p", "review-comment", review.comment || "")
        );

        listElement.appendChild(card);
      });

      renderPagination(currentPage, totalPages);
    } catch (error) {
      console.error("Loading reviews failed:", error);

      averageElement.textContent = "—";

      if (countElement) {
        countElement.textContent = "Reviews are temporarily unavailable.";
      }

      listElement.replaceChildren(
        createElement(
          "p",
          "review-empty",
          "We couldn't load reviews. Please refresh the page."
        )
      );

      paginationElement.replaceChildren();
    }
  }

  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      if (!submitButton || submitButton.disabled) return;

      const formData = new FormData(form);
      const rating = formData.get("rating");

      const review = {
        name: String(formData.get("name") || "").trim(),
        email: String(formData.get("email") || "").trim(),
        rating: Number(rating),
        comment: String(formData.get("comment") || "").trim()
      };

      if (
        !review.name ||
        !review.email ||
        !review.comment ||
        !Number.isInteger(review.rating) ||
        review.rating < 1 ||
        review.rating > 5
      ) {
        if (messageElement) {
          messageElement.textContent =
            "Please complete all fields and select a rating.";
        }
        return;
      }

      submitButton.disabled = true;
      submitButton.textContent = "SUBMITTING...";

      if (messageElement) messageElement.textContent = "";

      try {
        const response = await fetch("/api/reviews", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(review)
        });

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.error || "Your review could not be submitted."
          );
        }

        if (messageElement) {
          messageElement.textContent =
            data.message || "Thank you! Your review is now published.";
        }

        form.reset();
        await loadReviews(1);
      } catch (error) {
        if (messageElement) {
          messageElement.textContent =
            error.message || "Something went wrong. Please try again.";
        }
      } finally {
        submitButton.disabled = false;
        submitButton.textContent = "SUBMIT REVIEW";
      }
    });
  }

  loadReviews(1);
});
