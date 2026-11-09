/* JavaScript for the contacts.php page only
 * At top level, fires off once browser HTML has fully loaded and built DOM tree
 * Shows errors in the .error-message class and then clears them
 * 
 */
document.addEventListener("DOMContentLoaded", function () {
    //This part of the code checks whether a form element exits, quits if there isn't
    //It also retrieves the elements by name, assigns them to variables for use later in the validation functions
    const form = document.querySelector('form');
    if (!form) return;
    const name = document.getElementById("name");
    const location = document.getElementById("location");
    const min_depth = document.getElementById("min_depth");
    const max_depth = document.getElementById("max_depth");
    const min_year = document.getElementById("min_year");
    const max_year = document.getElementById("max_year");

    //This function contains a regular expression to ensure a string is entirely
    // a positive whole number
    function isInt(value) {
        return /^\d+$/.test(value);
    }

     function getOrCreateErrorSpan(input) {
        let errorSpan = input.parentElement.querySelector(".error-message");
        if (!errorSpan) {
            errorSpan = document.createElement("span");
            errorSpan.className = "error-message";
            input.parentElement.appendChild(errorSpan);
        }
        return errorSpan;
    }

    function showError(input, message) {
        const errorSpan = getOrCreateErrorSpan(input);
        errorSpan.textContent = message;
        errorSpan.classList.add("visible");
        input.classList.add("invalid");
    }

    function removeError(input) {
        const errorSpan = input.parentElement.querySelector(".error-message");
        if (!errorSpan) return;
        errorSpan.textContent = "";
        errorSpan.classList.remove("visible");
        input.classList.remove("invalid");
    }

    function clearErrors() {
        document.querySelectorAll(".error-message").forEach(span => {
            span.textContent = "";
            span.classList.remove("visible");
        });
        document.querySelectorAll(".invalid").forEach(input => {
            input.classList.remove("invalid");
        });
    }

    //Validation for all the fields
    function validate() {
        let valid = true;
        clearErrors();
        if (name && name.value && name.value.trim().length < 2) {
            showError(name, "Name must be at least 2 characters");
            valid = false;
        }
        if (location && location.value && location.value.trim().length < 2) {
            showError(location, "Location must be at least 2 characters");
            valid = false;
        }
        if (min_depth && min_depth.value && !isInt(min_depth.value)) {
            showError(min_depth, "Minimum depth must be numeric");
            valid = false;
        }
        if (max_depth && max_depth.value && !isInt(max_depth.value)) {
            showError(max_depth, "Maximum depth must be numeric");
            valid = false;
        }
        if (min_year && min_year.value && !isInt(min_year.value)) {
            showError(min_year, "Start year must be numeric");
            valid = false;
        }
        if (max_year && max_year.value && !isInt(max_year.value)) {
            showError(max_year, "End year must be numeric");
            valid = false;
        }
        return valid;
    }

    //Live validation function
    function attachLiveValidation(input, validator, message) {
        if (!input) return;
        input.addEventListener('input', function () {
            const errorSpan = this.parentElement.querySelector('.error-message');
            if (!errorSpan) return;
            if (this.value && !validator(this.value)) {
                showError(this, message);
            } else {
                removeError(this);
            }
        });
    }

    // Attach live validation rules
    attachLiveValidation(name, valid => valid.trim().length >= 2, "Name must be at least 2 characters");
    attachLiveValidation(location, valid => valid.trim().length >= 2, "Location must be at least 2 characters");
    attachLiveValidation(min_depth, valid =>valid.trim() === "" || isInt(valid), "Min depth must be numeric");
    attachLiveValidation(max_depth, valid =>valid.trim() === "" || isInt(valid), "Max depth must be numeric");
    attachLiveValidation(min_year, valid =>valid.trim() === "" || isInt(valid), "Start year must be numeric");
    attachLiveValidation(max_year, valid =>valid.trim() === "" || isInt(valid), "End year must be numeric");

    //An event listener for the submit bitton to prevent default browser behaviour
    form.addEventListener("submit", function (e) {
        if (!validate()) {
            e.preventDefault();
        }
    });

});