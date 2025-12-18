var totalScore = 0;
var tilesRemaining = 100;
var currentBoard = []; // Keeps track of which tile is in which slot

const slotWidth = 1129 / 15; // 1129 is the width of the provided graphic for the board
const slotHeight = 80; // 80 is the height of the provided graphic for the board

const BoardMap = { // the spaces on the board that are special
    2: "double-word",
    6: "double-letter",
    8: "double-letter",
    12: "double-word"
};

$(document).ready(function() {
    init();
});

function init()  /* starts the game */
{
    console.log("Initializing Game...");
    createBoard();
    fillRack();
    updateScoreBoard();
    setupEventHandlers(); // how the buttons work

    // just to check console.log("Tiles in rack:", $(".tile").length);       // Should print 7
    // just to check console.log("Board slots created:", $(".board-slot").length); // Should print 15
}

function createBoard() 
{
    // console.log("Initializing createBoard...");
    const board = $("#board");
    board.empty();
    currentBoard = [];

    for (let i = 0; i < 15; i++) 
    {
        const slot = $("<div>")
            .addClass("board-slot")
            .attr("data-index", i)
            .css({
                position: "absolute",
                top: "0",
                left: (i * slotWidth) + "px",
                width: slotWidth + "px",
                height: slotHeight + "px"
            });

        slot.droppable({
            accept: ".tile", // ensures that only .tile goes through
            drop: function (event, ui) // drop is the conditional, only run funtion if accept is good
            {
                const index = $(this).data("index");

                if (currentBoard[index]) return; // prevents overwriting slots

                const oldIndex = ui.draggable.data("board-index");
                if (oldIndex !== undefined)
                {
                    currentBoard[oldIndex] = null;
                }

                // $(this).append(ui.draggable);
                ui.draggable.css({
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    "z-index": 10
                })
                .appendTo($(this))
                .data("board-index", index);

                currentBoard[index] = ui.draggable;
            }
        });

        board.append(slot);
        currentBoard.push(null);
    }

}

   
function fillRack() 
{
    // console.log("Initializing fillRack...");
    // console.log(ScrabbleTiles);
    const rack = $("#rack");
    rack.empty();

    for (let i = 0; i < 7; i++)
    {
        const letter = getRandomTile();

        if(letter !== null) // for at the end of the game, if there is less than seven tiles left
        {
            const tile = createTile(letter);
            rack.append(tile);
        }
    }

    rack.droppable({
        accept: ".tile",
        drop: function (event, ui)
        {
            const oldIndex =ui.draggable.data("board-index");
            if(oldIndex !== undefined) 
            {
                currentBoard[oldIndex] = null;
            }

            ui.draggable.css({ 
                position:"relative",
                top: 0, 
                left: 0,
                width: slotWidth + "px",
                height: slotHeight + "px",
                "z-index": 20
            })
            .removeData("board-index")
            .appendTo($(this));
        }
    });
}

function refillRack()
{
    const rack = $("#rack");
    const tilesNeeded = 7 - rack.children(".tile").length;

    for (let i = 0; i < tilesNeeded; i++) 
    {
        const letter = getRandomTile();

        if (letter !== null)
        {
            rack.append(createTile(letter));
        } else {
            break;
        }
    }
}


function getRandomTile()
{
    /* const letters = Object.keys(ScrabbleTiles);
    const rand = Math.floor(Math.random() * letters.length);
    return letters[rand];*/ 
    const availableLetters = Object.keys(ScrabbleTiles).filter(
        l => ScrabbleTiles[l]["number-remaining"] > 0
    );

    if (availableLetters.length === 0) return null; // the bag is empty

    const rand = Math.floor(Math.random() * availableLetters.length);
    // return availableLetters[rand];
    const chosenLetter = availableLetters[rand];


    // we do this now to avoid end game bug when the number of tiles remaining 
    // will be less than seven at the end
    ScrabbleTiles[chosenLetter]["number-remaining"]--;
    tilesRemaining--; // Update the global counter

    return chosenLetter;

    
}

function createTile(letter)
{
    const tile = $("<img>")
        .addClass("tile")
        .attr("data-letter", letter)
        .attr("data-value", ScrabbleTiles[letter].value || 0)
        .draggable({
            revert: "invalid",
            containment: "document"
        });

    if (letter === "_") 
    {
        tile.attr("src", "graphics_data/Scrabble_Tiles/Scrabble_Tile_Blank.jpg");
    } else {
        tile.attr("src", "graphics_data/Scrabble_Tiles/Scrabble_Tile_" + letter + ".jpg");
    }

    return tile;
}


function updateScoreBoard() 
{
    // console.log("Initializing updateScoreBoard...");
    $("#score").text(totalScore);
    $("#remaining-tiles").text(tilesRemaining);
}

function clearBoard() // to implement the reset button
{
    $(".board-slot").empty();
    currentBoard.fill(null);

}

function resetGameData() // helper function for restart button
{
    for (let letter in ScrabbleTiles) {
        if (ScrabbleTiles.hasOwnProperty(letter)) {
            // puts the number-remaining back to the original distribution
            ScrabbleTiles[letter]["number-remaining"] = ScrabbleTiles[letter]["original-distribution"];
        }
    }
}

function setupEventHandlers() 
{
    // console.log("Initializing setupEventHandlers...");
    $("#clear-btn").click(function () {

        for (let i = 0; i < currentBoard.length; i++) 
        {
            const tile = currentBoard[i];
            if (tile)
            {
                tile
                    .css({
                        position: "relative",
                        top: "",
                        left: "",
                        width: slotWidth + "px",
                        height: slotHeight + "px"
                    })
                    .removeData("board-index")
                    .appendTo("#rack");

                currentBoard[i] = null;
            }
        }
    });

    // console.log("After clear:");
    // console.log("currentBoard:", currentBoard); // should be all null
    // console.log("Tiles in rack:", $("#rack .tile").length); // should be 7



    $("#reset-btn").click(function () {
        // console.log("Rack tiles after refresh:", $("#rack .tile").length);
        // console.log("Board tiles after refresh:", $(".board-slot .tile").length);

        // if the player wants to refresh their tiles, they will get added to the bag again
        $(".tile").each(function() {
            const letter = $(this).attr("data-letter");

            ScrabbleTiles[letter]["number-remaining"]++;
            tilesRemaining++;
        });

        clearBoard();
        $("#rack").empty();

        fillRack();
        updateScoreBoard();
    });

    $("#restart-btn").click(function () {
        totalScore = 0;
        tilesRemaining = 100;

        resetGameData();

        createBoard();
        $("#rack").empty();

        fillRack();
        updateScoreBoard();

    });

    $("#submit-btn").click(function () {
        calculateScore();

        // console.log("Tiles remaining:", tilesRemaining);
        // console.log("Rack tiles:", $("#rack .tile").length);
        // console.log("Board tiles:", $(".board-slot .tile").length);

    });
}

function calculateScore()
{
    let wordScore = 0;
    let wordMultiplier = 1;
    let tilesUsed = 0;
    let started = false;
    let ended = false;

    for (let i = 0; i < currentBoard.length; i++)
    {
        const tile = currentBoard[i];

        if (tile)
        {
            started = true;
            tilesUsed++;

            let letterScore = parseInt(tile.attr("data-value"));

            if (BoardMap[i] === "double-letter")
            {
                letterScore *= 2;
            }
            if (BoardMap[i] === "double-word")
            {
                wordMultiplier *= 2;
            }

            wordScore += letterScore;
        } else if (started) {
            ended = true;
        } else if (ended && tile) {
            alert("Word must be contiguous!");
            return;
        }
    }

    if (tilesUsed < 2) {
        alert("Place at least 2 letters.");
        return;
    }

    totalScore += wordScore * wordMultiplier;

    for (let i = 0; i< currentBoard.length; i++)
    {
        const tile = currentBoard[i];
        if (tile)
        {
            const letter = tile.attr("data-letter");
            
            /* This is done when the tiles are put on the rack,
            and is taken care of in the refresh button if they are put back
            if (ScrabbleTiles[letter]["number-remaining"] > 0)
            {
                ScrabbleTiles[letter]["number-remaining"] -= 1;
                tilesRemaining -=1;
            }*/
            tile.remove();
            currentBoard[i] = null;
        }
    }

    refillRack(); // ensure that unused tiles stay

    updateScoreBoard();
}


