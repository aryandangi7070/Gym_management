// ==========================================
// POWERFIT GYM - MAIN APPLICATION LOGIC
// Demonstrates React state management, hooks (useState, useEffect), 
// component-based architecture, and controlled forms.
// ==========================================

import { FiMenu, FiX } from 'react-icons/fi';
import { FaFacebookF, FaInstagram, FaYoutube, FaEnvelope, FaPhoneAlt } from 'react-icons/fa';
import { FaXTwitter, FaLocationDot } from 'react-icons/fa6';
import { useState, useEffect, useRef } from 'react';
import './App.css';

// ----------------------------------------------------
// MAIN PARENT COMPONENT: Holds global state and layout
// ----------------------------------------------------
function App() {
    // --- Global State Management ---
    const [activeSection, setActiveSection] = useState('home'); // Tracks viewport position for nav highlighting
    const [scrolled, setScrolled] = useState(false); // Controls header frosted-glass effect
    const [showModal, setShowModal] = useState(false); // Toggles the Join/Payment interface
    const [showChat, setShowChat] = useState(false); // Toggles the floating chat widget
    
    // Animated Counter States
    const [memberCount, setMemberCount] = useState(0);
    const [trainerCount, setTrainerCount] = useState(0);
    const [classCount, setClassCount] = useState(0);
    
    // User Form Data State (Controlled Component)
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        plan: 'basic'
    });

    // --- Side Effects (useEffect) ---
    
    // 1. Scroll Event Listener: Updates UI based on user scroll position
    useEffect(() => {
        const handleScroll = () => {
            setScrolled(window.scrollY > 50); // Triggers header style change

            // Intersection detection: Highlights the correct nav link based on scroll depth
            const sections = ['home', 'about', 'gallery', 'services', 'bmi', 'schedule', 'testimonials', 'plans', 'faq', 'contact'];
            const current = sections.find(section => {
                const element = document.getElementById(section);
                if (element) {
                    const rect = element.getBoundingClientRect();
                    return rect.top <= 100 && rect.bottom >= 100;
                }
                return false;
            });
            if (current) setActiveSection(current);

            // Scroll Reveal Animation: Adds 'visible' class when elements enter viewport
            document.querySelectorAll('.section').forEach(section => {
                const rect = section.getBoundingClientRect();
                if (rect.top < window.innerHeight - 100) {
                    section.classList.add('visible');
                }
            });
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll); // Cleanup memory leak
    }, []);

    // 2. Initial Mount Animation: Runs the number counters in the Hero section
    useEffect(() => {
        const animateCounter = (setter, target, duration = 2000) => {
            let start = 0;
            const increment = target / (duration / 16); // 60fps calculation
            const timer = setInterval(() => {
                start += increment;
                if (start >= target) {
                    setter(target);
                    clearInterval(timer);
                } else {
                    setter(Math.floor(start));
                }
            }, 16);
        };

        animateCounter(setMemberCount, 500);
        animateCounter(setTrainerCount, 25);
        animateCounter(setClassCount, 50);
    }, []);

    // --- Helper Functions ---
    
    // Smooth scrolling navigator
    const scrollToSection = (id) => {
        const element = document.getElementById(id);
        if (element) {
            element.scrollIntoView({ behavior: 'smooth' });
        }
    };

    // Universal input handler for the details form
    const handleInputChange = (e) => {
        let { name, value } = e.target;
        
        // Data Validation: Strictly filter the phone number to only keep digits (max 10)
        if (name === 'phone') {
            value = value.replace(/\D/g, '').slice(0, 10);
        }

        setFormData({
            ...formData,
            [name]: value
        });
    };

    // Final transaction execution
    const handleSubmit = (paymentDetails) => {
        // Simulated endpoint: Normally this data goes to an API like Razorpay/Stripe
        alert(`Payment Successful! Thanks ${formData.name}. We have received your payment and will activate your ${formData.plan} plan.`);
        setShowModal(false);
        setFormData({ name: '', email: '', phone: '', plan: 'basic' }); // State reset
    };

    // --- Main Render Tree ---
    return (
        <div>
            <Header 
                scrolled={scrolled}
                activeSection={activeSection}
                scrollToSection={scrollToSection}
            />
            
            <Hero 
                memberCount={memberCount}
                trainerCount={trainerCount}
                classCount={classCount}
                onJoinClick={() => setShowModal(true)}
            />
            
            <About />
            <Gallery />
            <Services />
            <BMICalculator />
            <ClassSchedule />
            <Testimonials />
            
            {/* Passes the state updater as a prop so clicking a plan opens the modal automatically */}
            <Plans onSelectPlan={(plan) => {
                setFormData({ ...formData, plan });
                setShowModal(true);
            }} />
            
            <FAQ />
            <Contact />
            <Footer />

            <ChatWidget show={showChat} setShow={setShowChat} />

            {/* Conditional Rendering: Only mounts modal if state is true */}
            {showModal && (
                <JoinModal
                    formData={formData}
                    onInputChange={handleInputChange}
                    onSubmit={handleSubmit}
                    onClose={() => setShowModal(false)}
                />
            )}
        </div>
    );
}

// ----------------------------------------------------
// HEADER COMPONENT: Features a responsive sliding drawer
// ----------------------------------------------------
function Header({ scrolled, activeSection, scrollToSection }) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const navItems = ['home', 'about', 'gallery', 'services', 'bmi', 'schedule', 'testimonials', 'plans', 'faq', 'contact'];

    return (
        <header className={`header ${scrolled ? 'scrolled' : ''}`}>
            {/* Hamburger Button */}
            <button className="menu-toggle" onClick={() => setIsMenuOpen(true)}>
                <FiMenu size={32} />
            </button>

            <h1 style={{ margin: '0 auto' }}>💪 PowerFit Gym</h1>
            
            {/* Spacer block to ensure the logo remains perfectly centered via flexbox */}
            <div style={{ width: '32px' }}></div>

            {/* Dark Overlay background: Closes menu when clicking outside */}
            <div 
                className={`menu-overlay ${isMenuOpen ? 'open' : ''}`} 
                onClick={() => setIsMenuOpen(false)}
            ></div>

            {/* Sliding Side Navigation Drawer */}
            <nav className={`side-nav ${isMenuOpen ? 'open' : ''}`}>
                <button className="close-menu" onClick={() => setIsMenuOpen(false)}>
                    <FiX size={32} />
                </button>
                <div className="side-nav-links">
                    {navItems.map(item => (
                        <a
                            key={item}
                            className={`side-nav-link ${activeSection === item ? 'active' : ''}`}
                            onClick={() => {
                                scrollToSection(item);
                                setIsMenuOpen(false); // Auto-close menu on selection
                            }}
                        >
                            {item.toUpperCase()}
                        </a>
                    ))}
                </div>
            </nav>
        </header>
    );
}

// ----------------------------------------------------
// HERO COMPONENT: Landing view with dynamic props
// ----------------------------------------------------
function Hero({ memberCount, trainerCount, classCount, onJoinClick }) {
    return (
        <section id="home" className="hero">
            <div className="hero-content">
                <h2>Train Hard. Stay Fit.</h2>
                <p>Your journey to a healthier life starts here.</p>
                <button className="btn pulse" onClick={onJoinClick}>
                    Join Now
                </button>
                
                <div className="hero-stats">
                    <div className="stat-item">
                        <div className="stat-number">{memberCount}+</div>
                        <div className="stat-label">Active Members</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-number">{trainerCount}+</div>
                        <div className="stat-label">Expert Trainers</div>
                    </div>
                    <div className="stat-item">
                        <div className="stat-number">{classCount}+</div>
                        <div className="stat-label">Weekly Classes</div>
                    </div>
                </div>
            </div>
        </section>
    );
}

// ----------------------------------------------------
// ABOUT COMPONENT: Static information block
// ----------------------------------------------------
function About() {
    return (
        <section id="about" className="section">
            <h2>About Us</h2>
            <p>
                PowerFit Gym provides modern equipment, certified trainers,
                and a motivating environment to help you reach your fitness goals.
                With over 10 years of experience, we've helped thousands transform
                their lives through fitness and wellness.
            </p>
        </section>
    );
}

// ----------------------------------------------------
// GALLERY COMPONENT: Dynamic grid with full-screen image modal
// ----------------------------------------------------
function Gallery() {
    const [selectedImage, setSelectedImage] = useState(null); // Tracks active image for modal
    
    // Mock database array for gallery images
    const images = [
        { url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=500', title: 'Modern Equipment' },
        { url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?w=500', title: 'Cardio Zone' },
        { url: 'https://plus.unsplash.com/premium_photo-1674062862190-2061c7950bf3?q=80&w=465&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D', title: 'Yoga Classes' },
        { url: 'https://images.squarespace-cdn.com/content/v1/62e39313a3615b384cc19035/c4866c27-cdd7-4932-985b-c931cd8cf9b7/Group+Workout+Classes', title: 'Group Training' },
        { url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=500', title: 'Weight Training' },
        { url: 'https://goat-fitness.com/wp-content/uploads/2022/01/shutterstock_1822207589.jpg', title: 'Personal Training' }
    ];

    return (
        <section id="gallery" className="section">
            <h2>Our Facility</h2>
            <p>Take a tour of our state-of-the-art gym</p>
            <div className="gallery-grid">
                {images.map((image, index) => (
                    <div 
                        key={index} 
                        className="gallery-item"
                        onClick={() => setSelectedImage(image)} // Opens modal
                    >
                        <img src={image.url} alt={image.title} />
                        <div className="gallery-overlay">
                            <h4>{image.title}</h4>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal: Only renders if an image is actively selected */}
            {selectedImage && (
                <div className="modal-overlay" onClick={() => setSelectedImage(null)}>
                    <div className="modal" onClick={(e) => e.stopPropagation()}>
                        <h2>{selectedImage.title}</h2>
                        <img 
                            src={selectedImage.url} 
                            alt={selectedImage.title}
                            style={{ width: '100%', borderRadius: '10px', marginTop: '20px' }}
                        />
                        <button 
                            className="btn" 
                            onClick={() => setSelectedImage(null)}
                            style={{ marginTop: '20px', width: '100%' }}
                        >
                            Close
                        </button>
                    </div>
                </div>
            )}
        </section>
    );
}

// ----------------------------------------------------
// SERVICES COMPONENT: Parent container mapping child cards
// ----------------------------------------------------
function Services() {
    const services = [
        { icon: '🏋️', name: 'Personal Training', description: 'One-on-one expert guidance' },
        { icon: '💪', name: 'Weight Training', description: 'Build strength and muscle' },
        { icon: '🏃', name: 'Cardio Programs', description: 'Boost endurance and stamina' },
        { icon: '🧘', name: 'Yoga & Zumba', description: 'Flexibility and fun workouts' }
    ];

    return (
        <section id="services" className="section">
            <h2>Our Services</h2>
            <div className="cards">
                {services.map((service, index) => (
                    <ServiceCard key={index} service={service} />
                ))}
            </div>
        </section>
    );
}

// Sub-component: Handles local hover state for CSS animations
function ServiceCard({ service }) {
    const [isHovered, setIsHovered] = useState(false);

    return (
        <div 
            className="card"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
        >
            <div className="card-icon" style={{
                transform: isHovered ? 'scale(1.2) rotate(5deg)' : 'scale(1)',
                transition: 'transform 0.3s ease'
            }}>
                {service.icon}
            </div>
            <h3>{service.name}</h3>
            <p className="card-description">{service.description}</p>
        </div>
    );
}

// ----------------------------------------------------
// BMI CALCULATOR COMPONENT: Client-side mathematical logic
// ----------------------------------------------------
function BMICalculator() {
    const [height, setHeight] = useState('');
    const [weight, setWeight] = useState('');
    const [bmi, setBmi] = useState(null);

    // Executes calculation and sets local state
    const calculateBMI = () => {
        if (height && weight) {
            const heightInMeters = height / 100;
            const bmiValue = (weight / (heightInMeters * heightInMeters)).toFixed(1);
            setBmi(bmiValue);
        }
    };

    // Evaluates BMI to return dynamic styling and text
    const getBMICategory = (bmi) => {
        if (bmi < 18.5) return { text: 'Underweight', color: '#3498db' };
        if (bmi < 25) return { text: 'Normal Weight', color: '#2ecc71' };
        if (bmi < 30) return { text: 'Overweight', color: '#f39c12' };
        return { text: 'Obese', color: '#e74c3c' };
    };

    const category = bmi ? getBMICategory(bmi) : null;

    return (
        <section id="bmi" className="section">
            <h2>BMI Calculator</h2>
            <p>Check your Body Mass Index</p>
            
            <div className="bmi-calculator">
                <div className="bmi-inputs">
                    <div className="form-group">
                        <label>Height (cm)</label>
                        <input 
                            type="number" 
                            value={height}
                            onChange={(e) => setHeight(e.target.value)}
                            placeholder="170"
                        />
                    </div>
                    <div className="form-group">
                        <label>Weight (kg)</label>
                        <input 
                            type="number" 
                            value={weight}
                            onChange={(e) => setWeight(e.target.value)}
                            placeholder="70"
                        />
                    </div>
                </div>
                <button className="btn" onClick={calculateBMI} style={{ width: '100%' }}>
                    Calculate BMI
                </button>

                {bmi && (
                    <div className="bmi-result" style={{ background: category.color }}>
                        <div className="bmi-value">{bmi}</div>
                        <div className="bmi-category">{category.text}</div>
                        <p style={{ fontSize: '14px', marginTop: '10px' }}>
                            {category.text === 'Normal Weight' 
                                ? 'Great! Keep up the good work!' 
                                : 'Consult with our trainers for a personalized plan!'}
                        </p>
                    </div>
                )}
            </div>
        </section>
    );
}

// ----------------------------------------------------
// CLASS SCHEDULE COMPONENT: Dictionary-driven tab system
// ----------------------------------------------------
function ClassSchedule() {
    const [selectedDay, setSelectedDay] = useState('Monday');

    // Data Structure: Object keys act as tabs, values populate the lists
    const schedule = {
        Monday: [
            { name: 'Morning Yoga', trainer: 'Smriti Ghoshal', time: '6:00 AM - 7:00 AM' },
            { name: 'HIIT', trainer: 'Rohan Sharma', time: '8:00 AM - 9:00 AM' },
            { name: 'Zumba Dance', trainer: 'Rukmini Thakur', time: '6:00 PM - 7:00 PM' }
        ],
        Tuesday: [
            { name: 'Strength Training', trainer: 'Rohan Sharma', time: '7:00 AM - 8:00 AM' },
            { name: 'Pilates', trainer: 'Shreya Shetty', time: '9:00 AM - 10:00 AM' },
            { name: 'Boxing', trainer: 'Arjun Reddy', time: '7:00 PM - 8:00 PM' }
        ],
        Wednesday: [
            { name: 'Yoga Flow', trainer: 'Smriti Ghoshal', time: '6:00 AM - 7:00 AM' },
            { name: 'CrossFit', trainer: 'Rohan Sharma', time: '8:00 AM - 9:00 AM' },
            { name: 'Spin Class', trainer: 'Rukmini Thakur', time: '6:30 PM - 7:30 PM' }
        ],
        Thursday: [
            { name: 'Cardio Blast', trainer: 'Arjun Reddy', time: '7:00 AM - 8:00 AM' },
            { name: 'Power Yoga', trainer: 'Smriti Ghoshal', time: '9:00 AM - 10:00 AM' },
            { name: 'Dance Fitness', trainer: 'Rukmini Thakur', time: '7:00 PM - 8:00 PM' }
        ],
        Friday: [
            { name: 'Total Body', trainer: 'Rohan Sharma', time: '6:00 AM - 7:00 AM' },
            { name: 'Zumba', trainer: 'Rukmini Thakur', time: '8:00 AM - 9:00 AM' },
            { name: 'HIIT', trainer: 'Arjun Reddy', time: '6:00 PM - 7:00 PM' }
        ],
        Saturday: [
            { name: 'Weekend Warrior', trainer: 'Rohan Sharma', time: '8:00 AM - 9:30 AM' },
            { name: 'Family Yoga', trainer: 'Smriti Ghoshal', time: '10:00 AM - 11:00 AM' },
            { name: 'Zumba Party', trainer: 'Rukmini Thakur', time: '5:00 PM - 6:00 PM' }
        ],
        Sunday: [
            { name: 'Gentle Yoga', trainer: 'Smriti Ghoshal', time: '9:00 AM - 10:00 AM' },
            { name: 'Recovery Stretch', trainer: 'Shreya Shetty', time: '11:00 AM - 12:00 PM' }
        ]
    };

    const days = Object.keys(schedule); // Extracts keys for UI generation

    return (
        <section id="schedule" className="section">
            <h2>Class Schedule</h2>
            <p>Find the perfect class for your schedule</p>
            
            <div className="schedule-container">
                <div className="day-tabs">
                    {days.map(day => (
                        <div
                            key={day}
                            className={`day-tab ${selectedDay === day ? 'active' : ''}`}
                            onClick={() => setSelectedDay(day)}
                        >
                            {day}
                        </div>
                    ))}
                </div>

                <div className="class-list">
                    {/* Accesses object dynamically based on current state */}
                    {schedule[selectedDay].map((classItem, index) => (
                        <div key={index} className="class-item">
                            <div className="class-info">
                                <h4>{classItem.name}</h4>
                                <p>Trainer: {classItem.trainer}</p>
                            </div>
                            <div className="class-time">{classItem.time}</div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
}

// ----------------------------------------------------
// TESTIMONIALS COMPONENT: Automated Carousel Logic
// ----------------------------------------------------
function Testimonials() {
    const [currentIndex, setCurrentIndex] = useState(0);

    const testimonials = [
        {
            name: 'Raj Kumar',
            text: 'PowerFit transformed my life! Lost 20kg in 6 months with their amazing trainers and supportive community.',
            avatar: '👨',
            rating: 5
        },
        {
            name: 'Agrani Anupam',
            text: 'Best gym in Vellore! The facilities are top-notch and the staff is incredibly motivating.',
            avatar: '👩',
            rating: 5
        },
        {
            name: 'Arjun Patel',
            text: 'Joined 3 months ago and already seeing great results. The personal training sessions are worth every rupee!',
            avatar: '👨',
            rating: 5
        },
        {
            name: 'Sneha Reddy',
            text: 'Love the yoga and zumba classes! The instructors are friendly and the atmosphere is so positive.',
            avatar: '👩',
            rating: 5
        }
    ];

    // Lifecycle Hook: Creates a looping timer to rotate reviews
    useEffect(() => {
        const timer = setInterval(() => {
            setCurrentIndex((prev) => (prev + 1) % testimonials.length);
        }, 5000); // Rotates every 5 seconds
        return () => clearInterval(timer);
    }, []);

    const current = testimonials[currentIndex];

    return (
        <section id="testimonials" className="section">
            <h2>What Our Members Say</h2>
            <p>Real transformations, real stories</p>
            
            <div className="testimonials-slider">
                <div className="testimonial-card">
                    <div className="testimonial-avatar">{current.avatar}</div>
                    <div className="testimonial-text">"{current.text}"</div>
                    <div className="testimonial-author">{current.name}</div>
                    <div className="testimonial-stars">
                        {'⭐'.repeat(current.rating)}
                    </div>
                </div>

                <div className="slider-dots">
                    {testimonials.map((_, index) => (
                        <div
                            key={index}
                            className={`slider-dot ${currentIndex === index ? 'active' : ''}`}
                            onClick={() => setCurrentIndex(index)}
                        />
                    ))}
                </div>
            </div>
        </section>
    );
}

// ----------------------------------------------------
// PLANS COMPONENT: Passes selection data upwards
// ----------------------------------------------------
function Plans({ onSelectPlan }) {
    const plans = [
        { name: 'Basic', price: '2000', features: ['Gym Access', 'Locker Facility', 'Shower Access'], popular: false },
        { name: 'Standard', price: '3500', features: ['All Basic Features', 'Group Classes', 'Nutrition Guide', 'Diet Consultation'], popular: true },
        { name: 'Premium', price: '5000', features: ['All Standard Features', 'Personal Trainer', 'Supplement Discount', 'Priority Booking'], popular: false }
    ];

    return (
        <section id="plans" className="section">
            <h2>Membership Plans</h2>
            <div className="cards">
                {plans.map((plan, index) => (
                    <PlanCard 
                        key={index} 
                        plan={plan} 
                        onSelect={() => onSelectPlan(plan.name.toLowerCase())} // Lifts state to App.jsx
                    />
                ))}
            </div>
        </section>
    );
}

function PlanCard({ plan, onSelect }) {
    return (
        <div className="card plan-card">
            {plan.popular && <div className="plan-badge">Most Popular</div>}
            <h3>{plan.name}</h3>
            <p>₹{plan.price} / Month</p>
            <ul className="plan-features">
                {plan.features.map((feature, i) => (
                    <li key={i}>{feature}</li>
                ))}
            </ul>
            <button className="btn" onClick={onSelect} style={{ marginTop: '20px', width: '100%' }}>
                Choose Plan
            </button>
        </div>
    );
}

// ----------------------------------------------------
// FAQ COMPONENT: Accordion state management
// ----------------------------------------------------
function FAQ() {
    const [openIndex, setOpenIndex] = useState(null); // Tracks which single FAQ is currently expanded

    const faqs = [
        { question: 'What are your gym timings?', answer: 'We are open 7 days a week from 5:00 AM to 11:00 PM. Extended hours on weekends!' },
        { question: 'Do you offer trial memberships?', answer: 'Yes! We offer a 7-day free trial for first-time visitors. Come experience PowerFit before committing.' },
        { question: 'Are personal trainers included?', answer: 'Personal trainers are included in the Premium plan. Standard and Basic members can book sessions separately.' },
        { question: 'What safety measures do you have?', answer: 'We maintain strict hygiene protocols, have trained staff for emergencies, and all equipment is regularly sanitized.' },
        { question: 'Can I freeze my membership?', answer: 'Yes, you can freeze your membership for up to 2 months per year with valid reasons (medical, travel, etc.).' },
        { question: 'Do you have parking facilities?', answer: 'Yes, we have free parking space for both cars and bikes for all our members.' }
    ];

    return (
        <section id="faq" className="section">
            <h2>Frequently Asked Questions</h2>
            <p>Got questions? We've got answers!</p>
            
            <div className="faq-container">
                {faqs.map((faq, index) => (
                    <div 
                        key={index} 
                        className={`faq-item ${openIndex === index ? 'open' : ''}`}
                    >
                        <div 
                            className="faq-question"
                            onClick={() => setOpenIndex(openIndex === index ? null : index)} // Toggles state safely
                        >
                            <span>{faq.question}</span>
                            <span className="faq-icon">
                                {openIndex === index ? '−' : '+'}
                            </span>
                        </div>
                        <div className="faq-answer">
                            {faq.answer}
                        </div>
                    </div>
                ))}
            </div>
        </section>
    );
}

// ----------------------------------------------------
// CHAT WIDGET COMPONENT: Simulated Async Bot responses
// ----------------------------------------------------
function ChatWidget({ show, setShow }) {
    const [messages, setMessages] = useState([
        { text: 'Hi! Welcome to PowerFit Gym! How can I help you today?', sender: 'bot' }
    ]);
    const [input, setInput] = useState('');
    const messagesEndRef = useRef(null); // DOM reference to force auto-scroll

    // Scroll to latest message logic
    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = () => {
        if (input.trim()) {
            // 1. Add user message
            setMessages([...messages, { text: input, sender: 'user' }]);
            setInput('');

            // 2. Simulate Async API Call: Delayed bot response
            setTimeout(() => {
                const responses = [
                    'Thanks for your message! Our team will get back to you shortly.',
                    'Great question! Would you like to schedule a visit to our gym?',
                    'We have amazing membership plans starting at ₹2000/month. Interested?',
                    'Our trainers are ready to help you achieve your fitness goals!'
                ];
                const randomResponse = responses[Math.floor(Math.random() * responses.length)];
                setMessages(prev => [...prev, { text: randomResponse, sender: 'bot' }]);
            }, 1000);
        }
    };

    // Allows "Enter" key to submit form instead of just clicking Send
    const handleKeyPress = (e) => {
        if (e.key === 'Enter') {
            handleSend();
        }
    };

    return (
        <div className="chat-widget">
            {show && (
                <div className="chat-window">
                    <div className="chat-header">
                        <div>
                            <h3>PowerFit Support</h3>
                            <p style={{ fontSize: '12px', opacity: 0.9 }}>We typically reply instantly</p>
                        </div>
                        <button className="chat-close" onClick={() => setShow(false)}>×</button>
                    </div>
                    
                    <div className="chat-messages">
                        {messages.map((msg, index) => (
                            <div key={index} className={`chat-message ${msg.sender}`}>
                                {msg.text}
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="chat-input-container">
                        <input
                            type="text"
                            className="chat-input"
                            placeholder="Type your message..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                        />
                        <button className="chat-send" onClick={handleSend}>Send</button>
                    </div>
                </div>
            )}
            
            <button 
                className="chat-button"
                onClick={() => setShow(!show)}
            >
                💬
            </button>
        </div>
    );
}

// ----------------------------------------------------
// CONTACT COMPONENT: Demonstrates using react-icons
// ----------------------------------------------------
function Contact() {
    const contactInfo = [
        { icon: <FaEnvelope />, title: 'Email', info: 'info@powerfitgym.com' },
        { icon: <FaPhoneAlt />, title: 'Phone', info: '+91 1234567890' },
        { icon: <FaLocationDot />, title: 'Address', info: 'Vellore, Tamil Nadu, India' }
    ];

    return (
        <section id="contact" className="section">
            <h2>Contact Us</h2>
            <div className="contact-grid">
                {contactInfo.map((contact, index) => (
                    <div key={index} className="contact-card">
                        <div style={{ fontSize: '36px', color: '#f04e30', marginBottom: '15px' }}>
                            {contact.icon}
                        </div>
                        <h3>{contact.title}</h3>
                        <p>{contact.info}</p>
                    </div>
                ))}
            </div>
        </section>
    );
}

// ----------------------------------------------------
// FOOTER COMPONENT: Brand social integrations
// ----------------------------------------------------
function Footer() {
    const socialLinks = [
        { icon: <FaFacebookF />, name: 'Facebook', url: 'https://facebook.com/powerfitgym' },
        { icon: <FaInstagram />, name: 'Instagram', url: 'https://instagram.com/powerfitgym' },
        { icon: <FaXTwitter />, name: 'X', url: 'https://twitter.com/powerfitgym' },
        { icon: <FaYoutube />, name: 'YouTube', url: 'https://youtube.com/powerfitgym' }
    ];

    const handleSocialClick = (url) => {
        window.open(url, '_blank');
    };

    return (
        <footer className="footer">
            <div className="footer-content">
                <div className="social-links">
                    {socialLinks.map((social, index) => (
                        <div 
                            key={index}
                            className="social-link"
                            onClick={() => handleSocialClick(social.url)}
                            title={`Follow us on ${social.name}`}
                        >
                            {social.icon}
                        </div>
                    ))}
                </div>
                <p>© 2026 PowerFit Gym. All rights reserved.</p>
                <p style={{ marginTop: '10px', fontSize: '14px', opacity: 0.7 }}>
                    Transform your body. Transform your life.
                </p>
            </div>
        </footer>
    );
}

// ----------------------------------------------------
// JOIN MODAL COMPONENT: Complex Multi-Step Form Logic
// ----------------------------------------------------
function JoinModal({ formData, onInputChange, onSubmit, onClose }) {
    // Component-level state to track form progression
    const [step, setStep] = useState(1);
    
    // Isolated state specifically for sensitive payment data
    const [paymentData, setPaymentData] = useState({
        nameOnCard: '',
        cardNumber: '',
        expiry: '',
        cvv: ''
    });

    // Validates credit card input patterns
    const handlePaymentChange = (e) => {
        let { name, value } = e.target;
        
        // Strip non-digits and enforce exact character limits
        if (name === 'cardNumber') value = value.replace(/\D/g, '').slice(0, 16);
        if (name === 'cvv') value = value.replace(/\D/g, '').slice(0, 3);
        
        // UX feature: Auto-format the expiry date to include a slash (MM/YY)
        if (name === 'expiry') {
            value = value.replace(/\D/g, '').slice(0, 4);
            if (value.length > 2) {
                value = value.slice(0, 2) + '/' + value.slice(2);
            }
        }
        
        setPaymentData(prev => ({ ...prev, [name]: value }));
    };

    // Transition Handler: Verifies Step 1 data before rendering Step 2
    const handleDetailsSubmit = (e) => {
        e.preventDefault(); // Prevents page reload
        // Hard validation check
        if (formData.phone.length !== 10) {
            alert("Please enter exactly 10 digits for your mobile number.");
            return;
        }
        setStep(2); // Proceed to Payment UI
    };

    // Transition Handler: Verifies Step 2 data before executing final submit
    const handlePaymentSubmit = (e) => {
        e.preventDefault();
        if (paymentData.cardNumber.length !== 16) {
            alert("Please enter a valid 16-digit card number.");
            return;
        }
        if (paymentData.cvv.length < 3) {
            alert("Please enter a valid 3-digit CVV.");
            return;
        }
        onSubmit(paymentData); // Passes validated data upwards to App's handleSubmit
    };

    // Helper logic to dynamically set billing amount based on plan choice
    const getPrice = () => {
        if (formData.plan === 'premium') return '5000';
        if (formData.plan === 'standard') return '3500';
        return '2000';
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal" onClick={(e) => e.stopPropagation()}>
                
                {/* JSX Conditional Rendering (Ternary Operator) based on Step */}
                {step === 1 ? (
                    <>
                        <h2>Join PowerFit Gym</h2>
                        <form onSubmit={handleDetailsSubmit}>
                            <div className="form-group">
                                <label>Full Name</label>
                                <input type="text" name="name" value={formData.name} onChange={onInputChange} required placeholder="Enter your name" />
                            </div>
                            <div className="form-group">
                                <label>Email</label>
                                <input type="email" name="email" value={formData.email} onChange={onInputChange} required placeholder="your@email.com" />
                            </div>
                            <div className="form-group">
                                <label>Phone (10 Digits)</label>
                                <input 
                                    type="tel" 
                                    name="phone" 
                                    value={formData.phone} 
                                    onChange={onInputChange} 
                                    required 
                                    placeholder="1234567890"
                                    pattern="[0-9]{10}" /* HTML5 fallback validation */
                                    title="Please enter exactly 10 digits"
                                />
                            </div>
                            <div className="form-group">
                                <label>Membership Plan</label>
                                <select name="plan" value={formData.plan} onChange={onInputChange}>
                                    <option value="basic">Basic - ₹2000/month</option>
                                    <option value="standard">Standard - ₹3500/month</option>
                                    <option value="premium">Premium - ₹5000/month</option>
                                </select>
                            </div>
                            <div className="modal-buttons">
                                <button type="submit" className="btn" style={{ flex: 1 }}>
                                    Proceed to Payment
                                </button>
                                <button type="button" className="btn btn-secondary" onClick={onClose} style={{ flex: 1 }}>
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </>
                ) : (
                    <>
                        <h2>Payment Details</h2>
                        <div style={{ marginBottom: '20px', padding: '15px', background: '#f8f8f8', borderRadius: '8px' }}>
                            <p style={{ margin: 0, color: '#333', fontWeight: '600' }}>
                                Total Due: <span style={{ color: '#f04e30', fontSize: '20px' }}>₹{getPrice()}</span>
                            </p>
                            <p style={{ margin: '5px 0 0 0', fontSize: '14px', color: '#666' }}>
                                Plan: {formData.plan.charAt(0).toUpperCase() + formData.plan.slice(1)}
                            </p>
                        </div>

                        <form onSubmit={handlePaymentSubmit}>
                            <div className="form-group">
                                <label>Name on Card</label>
                                <input type="text" name="nameOnCard" value={paymentData.nameOnCard} onChange={handlePaymentChange} required placeholder="Cardholder Name" />
                            </div>
                            <div className="form-group">
                                <label>Card Number</label>
                                <input type="text" name="cardNumber" value={paymentData.cardNumber} onChange={handlePaymentChange} required placeholder="1234 5678 9101 1121" />
                            </div>
                            <div style={{ display: 'flex', gap: '15px' }}>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>Expiry (MM/YY)</label>
                                    <input type="text" name="expiry" value={paymentData.expiry} onChange={handlePaymentChange} required placeholder="MM/YY" />
                                </div>
                                <div className="form-group" style={{ flex: 1 }}>
                                    <label>CVV</label>
                                    <input type="password" name="cvv" value={paymentData.cvv} onChange={handlePaymentChange} required placeholder="123" />
                                </div>
                            </div>
                            <div className="modal-buttons">
                                <button type="submit" className="btn" style={{ flex: 1 }}>
                                    Pay ₹{getPrice()}
                                </button>
                                {/* UX Flow: Allows user to step backward without losing data */}
                                <button type="button" className="btn btn-secondary" onClick={() => setStep(1)} style={{ flex: 1 }}>
                                    Back
                                </button>
                            </div>
                        </form>
                    </>
                )}

            </div>
        </div>
    );
}

export default App;