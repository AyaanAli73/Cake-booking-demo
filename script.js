// Wait until the entire HTML document is loaded before running the script
document.addEventListener('DOMContentLoaded', function() {
    
    // Get references to the HTML elements we need to work with
    const form = document.getElementById('custom-order-form');
    const successModal = document.getElementById('success-message');
    const closeModalButton = document.getElementById('close-modal');
    const fileInput = document.getElementById('cake-photo');
    const fileDisplay = document.getElementById('file-upload-display');


    // --- Feature 0: Update custom file input display ---
    fileInput.addEventListener('change', function() {
        if (this.files.length > 0) {
            // Show the name of the first file selected, plus a cute emoji
            fileDisplay.textContent = `File Selected: ${this.files[0].name} ✅`;
        } else {
            // Reset to default text if the file selection is cancelled
            fileDisplay.textContent = 'Choose Image (Optional) 🖼️';
        }
    });


    // --- Feature 1: Auto-fill form from signature cakes ---
    const orderButtons = document.querySelectorAll('.order-cake-btn');
    const cakeDetailsTextarea = document.getElementById('cake-details');
    const orderFormSection = document.getElementById('order-form');

    // Loop through each "Order This" button
    orderButtons.forEach(button => {
        // Add a click event listener to each button
        button.addEventListener('click', function() {
            // Get the cake name from the button's 'data-cake-name' attribute
            const cakeName = this.dataset.cakeName;
            
            // Create a nicely formatted string to put in the form
            const detailsText = `I would like to order the "${cakeName}" signature cake.\n\nSize: 1kg (Please change if needed).\nMessage on cake: `;
            
            // Set the value of the textarea to our pre-filled text
            cakeDetailsTextarea.value = detailsText;
            
            // Smoothly scroll the user down to the order form section
            orderFormSection.scrollIntoView({ behavior: 'smooth' });
        });
    });

    // --- Helper function to show a custom message instead of alert() ---
    function showCustomMessage(message) {
        // Since we cannot use alert(), we will reuse the success modal for errors
        const modalContent = successModal.querySelector('.modal-content');
        // Store original content to restore it later
        const originalContentHtml = modalContent.innerHTML;

        modalContent.innerHTML = `
            <h3 style="color: var(--accent-color);">Oops!</h3>
            <p>${message}</p>
            <button id="close-temp-modal" class="sleek-button">Close</button>
        `;
        successModal.style.display = 'flex';

        // Function to close the modal and restore content
        const closeAndRestore = () => {
             successModal.style.display = 'none';
             // Restore the original content for the next success message
             modalContent.innerHTML = originalContentHtml; 
             // Re-bind the original close button's event listener (since it was overwritten)
             document.getElementById('close-modal').addEventListener('click', closeSuccessModal);
        };

        // Add event listener to close the temporary modal
        document.getElementById('close-temp-modal').addEventListener('click', closeAndRestore);
    }

    // --- Feature 2: Handle form submission ---
    form.addEventListener('submit', function(event) {
        event.preventDefault(); 

        // --- Simple Validation ---
        const name = document.getElementById('name').value.trim();
        const mobile = document.getElementById('mobile').value.trim();
        const address = document.getElementById('address').value.trim();
        const deliveryDate = document.getElementById('delivery-date').value;

        if (!name || !mobile || !address || !deliveryDate) {
            showCustomMessage('Please fill out all *required* fields: Name, Mobile, Address, and Delivery Date.');
            return; 
        }

        const formData = new FormData(form);
        const action = form.getAttribute('action');

        if (!action || action === 'YOUR_UNIQUE_FORMSPREE_URL') {
            showCustomMessage('The order form is not yet configured. Please replace "YOUR_UNIQUE_FORMSPREE_URL" in the HTML with your actual Formspree endpoint.');
            return;
        }

        // Optional: Show a simple loading indicator (using the button state)
        const submitButton = form.querySelector('button[type="submit"]');
        submitButton.textContent = 'Sending... ⏳';
        submitButton.disabled = true;

        fetch(action, {
            method: 'POST',
            body: formData,
            headers: {
                'Accept': 'application/json'
            }
        }).then(response => {
            if (response.ok) {
                successModal.style.display = 'flex';
                form.reset(); 
                // Reset file input display text on successful submission
                fileDisplay.textContent = 'Choose Image (Optional) 🖼️';
            } else {
                showCustomMessage('Oops! There was a problem submitting your form. Please try again later.');
            }
        }).catch(error => {
            console.error('Form submission error:', error);
            showCustomMessage('A network problem occurred. Please check your connection and try again.');
        }).finally(() => {
            // Restore button state regardless of success or failure
            submitButton.textContent = 'Send Sweet Request 💌';
            submitButton.disabled = false;
        });
    });

    // --- Feature 3: Close the success modal ---
    const closeSuccessModal = function() {
        successModal.style.display = 'none';
    };
    closeModalButton.addEventListener('click', closeSuccessModal);
});